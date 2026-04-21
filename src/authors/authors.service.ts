import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { throwPrismaHttpException } from '../common/prisma-http-exception';
import { CreateAuthorDto } from './dto/create-author.dto';
import { UpdateAuthorDto } from './dto/update-author.dto';

@Injectable()
export class AuthorsService {
  constructor(private readonly prisma: PrismaService) {}

  create(createAuthorDto: CreateAuthorDto) {
    return this.prisma.author
      .create({
        data: {
          name: createAuthorDto.name,
          bio: createAuthorDto.bio?.trim() || null,
        },
      })
      .catch((error: unknown) => throwPrismaHttpException(error, 'Author'));
  }

  findAll() {
    return this.prisma.author.findMany({
      include: { books: true },
      orderBy: { id: 'asc' },
    });
  }

  async findAllPaginated(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.author.findMany({
        skip,
        take: limit,
        include: { books: true },
        orderBy: { id: 'asc' },
      }),
      this.prisma.author.count(),
    ]);

    return { items, total };
  }

  findOne(id: number) {
    return this.prisma.author.findUnique({
      where: { id },
      include: { books: true },
    });
  }

  async findOneOrThrow(id: number) {
    const author = await this.findOne(id);
    if (!author) {
      throw new NotFoundException('Author not found');
    }

    return author;
  }

  findBooks(authorId: number) {
    return this.prisma.book.findMany({
      where: { authorId },
      include: {
        author: true,
        genre: true,
      },
      orderBy: { id: 'asc' },
    });
  }

  async findBooksPaginated(authorId: number, page: number, limit: number) {
    const skip = (page - 1) * limit;
    const where = { authorId };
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

  findBook(authorId: number, bookId: number) {
    return this.prisma.book.findFirst({
      where: {
        id: bookId,
        authorId,
      },
      include: {
        author: true,
        genre: true,
      },
    });
  }

  async findBookOrThrow(authorId: number, bookId: number) {
    const book = await this.findBook(authorId, bookId);
    if (!book) {
      throw new NotFoundException('Book not found');
    }

    return book;
  }

  update(id: number, updateAuthorDto: UpdateAuthorDto) {
    return this.prisma.author
      .update({
        where: { id },
        data: {
          name: updateAuthorDto.name,
          bio:
            updateAuthorDto.bio === undefined
              ? undefined
              : updateAuthorDto.bio.trim() || null,
        },
      })
      .catch((error: unknown) => throwPrismaHttpException(error, 'Author'));
  }

  remove(id: number) {
    return this.prisma.author
      .delete({ where: { id } })
      .catch((error: unknown) => throwPrismaHttpException(error, 'Author'));
  }
}
