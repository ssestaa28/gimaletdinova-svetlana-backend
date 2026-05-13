import {
  ConflictException,
  Inject,
  Injectable,
  MessageEvent,
  NotFoundException,
} from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { throwPrismaHttpException } from '../common/prisma-http-exception';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ObjectStorageService } from '../object-storage/object-storage.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';
import { createHash } from 'node:crypto';

type BookEventPayload = {
  action: 'created' | 'updated' | 'deleted';
  id: number;
  title: string;
  at: string;
};
type BookWithRelations = Prisma.BookGetPayload<{
  include: {
    author: true;
    genre: true;
  };
}>;
type PaginatedBooksResult = {
  items: BookWithRelations[];
  total: number;
};
type IdempotentCreateResult = {
  book: {
    id: number;
    title: string;
    description: string | null;
    publishYear: number | null;
    coverUrl: string | null;
    authorId: number;
    genreId: number;
    createdAt: Date;
  };
  replayed: boolean;
};

const BOOKS_CACHE_TTL_MS = 5_000;

@Injectable()
export class BooksService {
  private readonly updates$ = new Subject<BookEventPayload>();

  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    private readonly objectStorageService: ObjectStorageService,
  ) {}

  findAll() {
    return this.prisma.book.findMany({
      include: {
        author: true,
        genre: true,
      },
      orderBy: { id: 'asc' },
    });
  }

  async findAllPaginated(page: number, limit: number) {
    const cacheKey = `books:list:${page}:${limit}`;
    const cached = await this.cacheManager.get<PaginatedBooksResult>(cacheKey);
    if (cached) {
      return cached;
    }

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.book.findMany({
        skip,
        take: limit,
        include: {
          author: true,
          genre: true,
        },
        orderBy: { id: 'asc' },
      }),
      this.prisma.book.count(),
    ]);

    const result: PaginatedBooksResult = { items, total };
    await this.cacheManager.set(cacheKey, result, BOOKS_CACHE_TTL_MS);
    return result;
  }

  async findOne(id: number) {
    const cacheKey = `books:item:${id}`;
    const cached = await this.cacheManager.get<BookWithRelations>(cacheKey);
    if (cached) {
      return cached;
    }

    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        author: true,
        genre: true,
      },
    });

    if (book) {
      await this.cacheManager.set(cacheKey, book, BOOKS_CACHE_TTL_MS);
    }

    return book;
  }

  async findOneOrThrow(id: number) {
    const book = await this.findOne(id);
    if (!book) {
      throw new NotFoundException('Book not found');
    }

    return book;
  }

  async findAuthorById(authorId: number) {
    const author = await this.prisma.author.findUnique({ where: { id: authorId } });
    if (!author) {
      throw new NotFoundException('Author not found');
    }

    return author;
  }

  async findGenreById(genreId: number) {
    const genre = await this.prisma.genre.findUnique({ where: { id: genreId } });
    if (!genre) {
      throw new NotFoundException('Genre not found');
    }

    return genre;
  }

  findReviews(bookId: number) {
    return this.prisma.review.findMany({
      where: { bookId },
      include: {
        user: true,
        book: true,
      },
      orderBy: { id: 'asc' },
    });
  }

  async findReviewsPaginated(bookId: number, page: number, limit: number) {
    const skip = (page - 1) * limit;
    const where = { bookId };
    const [items, total] = await Promise.all([
      this.prisma.review.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: true,
          book: true,
        },
        orderBy: { id: 'asc' },
      }),
      this.prisma.review.count({ where }),
    ]);

    return { items, total };
  }

  findReview(bookId: number, reviewId: number) {
    return this.prisma.review.findFirst({
      where: {
        id: reviewId,
        bookId,
      },
      include: {
        user: true,
        book: true,
      },
    });
  }

  async findReviewOrThrow(bookId: number, reviewId: number) {
    const review = await this.findReview(bookId, reviewId);
    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return review;
  }

  async create(createBookDto: CreateBookDto) {
    const created = await this.prisma.book
      .create({
        data: {
          title: createBookDto.title,
          description: createBookDto.description?.trim() || null,
          publishYear: createBookDto.publishYear ?? null,
          authorId: createBookDto.authorId,
          genreId: createBookDto.genreId,
        },
      })
      .catch((error: unknown) => throwPrismaHttpException(error, 'Book'));

    this.updates$.next({
      action: 'created',
      id: created.id,
      title: created.title,
      at: new Date().toISOString(),
    });

    return created;
  }

  async createIdempotent(createBookDto: CreateBookDto, idempotencyKey: string) {
    const result = await this.prisma.$transaction(async (tx) => {
      const keyHash = this.hashValue(idempotencyKey);
      const bodyHash = this.hashValue(this.toStableJson(createBookDto));
      const existingKey = await tx.idempotencyKey.findUnique({
        where: { keyHash },
      });

      if (existingKey) {
        return this.resolveReplay(tx, existingKey.resourceId, existingKey.requestHash, bodyHash);
      }

      const book = await tx.book
        .create({ data: this.toCreateBookData(createBookDto) })
        .catch((error: unknown) => throwPrismaHttpException(error, 'Book'));

      await tx.idempotencyKey
        .create({
          data: {
            keyHash,
            requestHash: bodyHash,
            resourceId: book.id,
          },
        })
        .catch((error: unknown) =>
          throwPrismaHttpException(error, 'Idempotency key'),
        );

      return { book, replayed: false };
    });

    if (!result.replayed) {
      this.updates$.next({
        action: 'created',
        id: result.book.id,
        title: result.book.title,
        at: new Date().toISOString(),
      });
    }

    return result.book;
  }

  async update(id: number, updateBookDto: UpdateBookDto) {
    const data = {
      title: updateBookDto.title,
      description:
        updateBookDto.description === undefined
          ? undefined
          : updateBookDto.description.trim() || null,
      publishYear: updateBookDto.publishYear,
      authorId: updateBookDto.authorId,
      genreId: updateBookDto.genreId,
    };

    const updated = await this.prisma.book
      .update({
        where: { id },
        data,
      })
      .catch((error: unknown) => throwPrismaHttpException(error, 'Book'));

    this.updates$.next({
      action: 'updated',
      id: updated.id,
      title: updated.title,
      at: new Date().toISOString(),
    });

    return updated;
  }

  async remove(id: number) {
    const deleted = await this.prisma.book
      .delete({ where: { id } })
      .catch((error: unknown) => throwPrismaHttpException(error, 'Book'));

    this.updates$.next({
      action: 'deleted',
      id: deleted.id,
      title: deleted.title,
      at: new Date().toISOString(),
    });

    return deleted;
  }

  async uploadCover(id: number, file: Express.Multer.File) {
    await this.findOneOrThrow(id);

    const extension = this.detectFileExtension(file);
    const key = `books/${id}/${Date.now()}-${Math.round(Math.random() * 1e9)}.${extension}`;
    const coverUrl = await this.objectStorageService.uploadPublicObject({
      key,
      body: file.buffer,
      contentType: file.mimetype,
    });

    const updated = await this.prisma.book.update({
      where: { id },
      data: { coverUrl },
    });

    await this.cacheManager.del(`books:item:${id}`);
    return updated;
  }

  getFormData() {
    return Promise.all([
      this.prisma.author.findMany({ orderBy: { name: 'asc' } }),
      this.prisma.genre.findMany({ orderBy: { name: 'asc' } }),
    ]);
  }

  async getEditFormData(id: number) {
    const [book, [authors, genres]] = await Promise.all([
      this.findOne(id),
      this.getFormData(),
    ]);

    if (!book) {
      return null;
    }

    return {
      book,
      authors: authors.map((author) => ({
        ...author,
        selected: author.id === book.authorId,
      })),
      genres: genres.map((genre) => ({
        ...genre,
        selected: genre.id === book.genreId,
      })),
    };
  }

  async getEditFormDataOrThrow(id: number) {
    const formData = await this.getEditFormData(id);
    if (!formData) {
      throw new NotFoundException('Book not found');
    }

    return formData;
  }

  streamEvents(): Observable<MessageEvent> {
    return this.updates$.asObservable().pipe(
      map((payload) => ({
        type: 'books-updated',
        data: payload,
      })),
    );
  }

  private detectFileExtension(file: Express.Multer.File): string {
    const mimeExtensionMap: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };

    return mimeExtensionMap[file.mimetype] ?? 'bin';
  }

  private hashValue(value: string): string {
    return createHash('sha256').update(value).digest('hex');
  }

  private toCreateBookData(createBookDto: CreateBookDto) {
    return {
      title: createBookDto.title,
      description: createBookDto.description?.trim() || null,
      publishYear: createBookDto.publishYear ?? null,
      authorId: createBookDto.authorId,
      genreId: createBookDto.genreId,
    };
  }

  private async resolveReplay(
    tx: Prisma.TransactionClient,
    resourceId: number,
    savedBodyHash: string,
    incomingBodyHash: string,
  ): Promise<IdempotentCreateResult> {
    if (savedBodyHash !== incomingBodyHash) {
      throw new ConflictException(
        'Idempotency-Key was already used with a different request body',
      );
    }

    const book = await tx.book.findUnique({
      where: { id: resourceId },
    });

    if (!book) {
      throw new NotFoundException('Book for Idempotency-Key not found');
    }

    return { book, replayed: true };
  }

  private toStableJson(payload: unknown): string {
    if (Array.isArray(payload)) {
      return `[${payload.map((item) => this.toStableJson(item)).join(',')}]`;
    }

    if (payload !== null && typeof payload === 'object') {
      const entries = Object.entries(payload as Record<string, unknown>).sort(
        ([a], [b]) => a.localeCompare(b),
      );
      const normalized = entries.map(
        ([key, value]) => `"${key}":${this.toStableJson(value)}`,
      );
      return `{${normalized.join(',')}}`;
    }

    return JSON.stringify(payload);
  }
}
