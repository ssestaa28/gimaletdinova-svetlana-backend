import { Injectable, MessageEvent } from '@nestjs/common';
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

  findOne(id: number) {
    return this.prisma.book.findUnique({
      where: { id },
      include: {
        author: true,
        genre: true,
      },
    });
  }

  async create(createBookDto: CreateBookDto) {
    const created = await this.prisma.book.create({
      data: {
        title: createBookDto.title,
        description: createBookDto.description?.trim() || null,
        publishYear: createBookDto.publishYear ?? null,
        authorId: createBookDto.authorId,
        genreId: createBookDto.genreId,
      },
    });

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

    const updated = await this.prisma.book.update({
      where: { id },
      data,
    });

    this.updates$.next({
      action: 'updated',
      id: updated.id,
      title: updated.title,
      at: new Date().toISOString(),
    });

    return updated;
  }

  async remove(id: number) {
    const deleted = await this.prisma.book.delete({ where: { id } });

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

  streamEvents(): Observable<MessageEvent> {
    return this.updates$.asObservable().pipe(
      map((payload) => ({
        type: 'books-updated',
        data: payload,
      })),
    );
  }
}
