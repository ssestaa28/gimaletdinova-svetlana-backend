import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  create(createReviewDto: CreateReviewDto) {
    return this.prisma.review.create({
      data: {
        rating: createReviewDto.rating,
        comment: createReviewDto.comment?.trim() || null,
        userId: createReviewDto.userId,
        bookId: createReviewDto.bookId,
      },
    });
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

  findOne(id: number) {
    return this.prisma.review.findUnique({
      where: { id },
      include: {
        user: true,
        book: true,
      },
    });
  }

  update(id: number, updateReviewDto: UpdateReviewDto) {
    return this.prisma.review.update({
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
    });
  }

  remove(id: number) {
    return this.prisma.review.delete({ where: { id } });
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
}
