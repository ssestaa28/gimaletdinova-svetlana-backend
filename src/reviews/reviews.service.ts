import { Injectable, NotFoundException } from '@nestjs/common';
import { throwPrismaHttpException } from '../common/prisma-http-exception';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  create(createReviewDto: CreateReviewDto) {
    return this.prisma.review
      .create({
        data: {
          rating: createReviewDto.rating,
          comment: createReviewDto.comment?.trim() || null,
          userId: createReviewDto.userId,
          bookId: createReviewDto.bookId,
        },
      })
      .catch((error: unknown) => throwPrismaHttpException(error, 'Review'));
  }

  findAll() {
    return this.prisma.review.findMany({
      include: {
        user: true,
        book: true,
      },
      orderBy: { id: 'asc' },
    });
  }

  async findAllPaginated(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.review.findMany({
        skip,
        take: limit,
        include: {
          user: true,
          book: true,
        },
        orderBy: { id: 'asc' },
      }),
      this.prisma.review.count(),
    ]);

    return { items, total };
  }

  findOne(id: number) {
    return this.prisma.review.findUnique({
      where: { id },
      include: {
        user: true,
        book: true,
      },
    });
  }

  async findOneOrThrow(id: number) {
    const review = await this.findOne(id);
    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return review;
  }

  async findUserById(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findBookById(bookId: number) {
    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      throw new NotFoundException('Book not found');
    }

    return book;
  }

  update(id: number, updateReviewDto: UpdateReviewDto) {
    return this.prisma.review
      .update({
        where: { id },
        data: {
          rating: updateReviewDto.rating,
          comment:
            updateReviewDto.comment === undefined
              ? undefined
              : updateReviewDto.comment.trim() || null,
          userId: updateReviewDto.userId,
          bookId: updateReviewDto.bookId,
        },
      })
      .catch((error: unknown) => throwPrismaHttpException(error, 'Review'));
  }

  remove(id: number) {
    return this.prisma.review
      .delete({ where: { id } })
      .catch((error: unknown) => throwPrismaHttpException(error, 'Review'));
  }

  getFormData() {
    return Promise.all([
      this.prisma.user.findMany({ orderBy: { name: 'asc' } }),
      this.prisma.book.findMany({ orderBy: { title: 'asc' } }),
    ]);
  }

  async getEditFormData(id: number) {
    const [review, [users, books]] = await Promise.all([
      this.findOne(id),
      this.getFormData(),
    ]);

    if (!review) {
      return null;
    }

    return {
      review,
      users: users.map((user) => ({
        ...user,
        selected: user.id === review.userId,
      })),
      books: books.map((book) => ({
        ...book,
        selected: book.id === review.bookId,
      })),
    };
  }

  async getEditFormDataOrThrow(id: number) {
    const formData = await this.getEditFormData(id);
    if (!formData) {
      throw new NotFoundException('Review not found');
    }

    return formData;
  }
}
