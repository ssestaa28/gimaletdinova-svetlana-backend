import { Injectable, MessageEvent, NotFoundException } from '@nestjs/common';
import { throwPrismaHttpException } from '../common/prisma-http-exception';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';

type BookEventPayload = {
  action: 'created' | 'updated' | 'deleted';
  id: number;
  title: string;
  at: string;
};

@Injectable()
export class BooksService {
  private readonly updates$ = new Subject<BookEventPayload>();

  constructor(private readonly prisma: PrismaService) {}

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

    return { items, total };
  }

  findOne(id: number) {
    return this.prisma.book.findUnique({
      where: { id },
      include: {
        author: true,
        genre: true,
      },
    });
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
}
