import { Injectable, NotFoundException } from '@nestjs/common';
import { throwPrismaHttpException } from '../common/prisma-http-exception';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGenreDto } from './dto/create-genre.dto';
import { UpdateGenreDto } from './dto/update-genre.dto';

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  create(createGenreDto: CreateGenreDto) {
    return this.prisma.genre
      .create({
        data: { name: createGenreDto.name },
      })
      .catch((error: unknown) => throwPrismaHttpException(error, 'Genre'));
  }

  findAll() {
    return this.prisma.genre.findMany({
      include: { books: true },
      orderBy: { id: 'asc' },
    });
  }

  async findAllPaginated(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.genre.findMany({
        skip,
        take: limit,
        include: { books: true },
        orderBy: { id: 'asc' },
      }),
      this.prisma.genre.count(),
    ]);

    return { items, total };
  }

  findOne(id: number) {
    return this.prisma.genre.findUnique({
      where: { id },
      include: { books: true },
    });
  }

  async findOneOrThrow(id: number) {
    const genre = await this.findOne(id);
    if (!genre) {
      throw new NotFoundException('Genre not found');
    }

    return genre;
  }

  findBooks(genreId: number) {
    return this.prisma.book.findMany({
      where: { genreId },
      include: {
        author: true,
        genre: true,
      },
      orderBy: { id: 'asc' },
    });
  }

  async findBooksPaginated(genreId: number, page: number, limit: number) {
    const skip = (page - 1) * limit;
    const where = { genreId };
    const [items, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        skip,
        take: limit,
        include: {
          author: true,
          genre: true,
        },
        orderBy: { id: 'asc' },
      }),
      this.prisma.book.count({ where }),
    ]);

    return { items, total };
  }

  findBook(genreId: number, bookId: number) {
    return this.prisma.book.findFirst({
      where: {
        id: bookId,
        genreId,
      },
      include: {
        author: true,
        genre: true,
      },
    });
  }

  async findBookOrThrow(genreId: number, bookId: number) {
    const book = await this.findBook(genreId, bookId);
    if (!book) {
      throw new NotFoundException('Book not found');
    }

    return book;
  }

  update(id: number, updateGenreDto: UpdateGenreDto) {
    return this.prisma.genre
      .update({
        where: { id },
        data: { name: updateGenreDto.name },
      })
      .catch((error: unknown) => throwPrismaHttpException(error, 'Genre'));
  }

  remove(id: number) {
    return this.prisma.genre
      .delete({ where: { id } })
      .catch((error: unknown) => throwPrismaHttpException(error, 'Genre'));
  }
}
