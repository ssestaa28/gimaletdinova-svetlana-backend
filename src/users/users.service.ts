import { Injectable, NotFoundException } from '@nestjs/common';
import { throwPrismaHttpException } from '../common/prisma-http-exception';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async findAllPaginated(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take: limit,
        orderBy: { id: 'asc' },
      }),
      this.prisma.user.count(),
    ]);

    return { items, total };
  }

  findOne(id: number) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        reviews: {
          include: { book: true },
          orderBy: { id: 'desc' },
        },
      },
    });
  }

  async findOneOrThrow(id: number) {
    const user = await this.findOne(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  findReviews(userId: number) {
    return this.prisma.review.findMany({
      where: { userId },
      include: {
        user: true,
        book: true,
      },
      orderBy: { id: 'asc' },
    });
  }

  async findReviewsPaginated(userId: number, page: number, limit: number) {
    const skip = (page - 1) * limit;
    const where = { userId };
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

  findReview(userId: number, reviewId: number) {
    return this.prisma.review.findFirst({
      where: {
        id: reviewId,
        userId,
      },
      include: {
        user: true,
        book: true,
      },
    });
  }

  async findReviewOrThrow(userId: number, reviewId: number) {
    const review = await this.findReview(userId, reviewId);
    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return review;
  }

  create(createUserDto: CreateUserDto) {
    return this.prisma.user
      .create({
        data: {
          name: createUserDto.name,
          email: createUserDto.email,
        },
      })
      .catch((error: unknown) => throwPrismaHttpException(error, 'User'));
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return this.prisma.user
      .update({
        where: { id },
        data: {
          name: updateUserDto.name,
          email: updateUserDto.email,
        },
      })
      .catch((error: unknown) => throwPrismaHttpException(error, 'User'));
  }

  remove(id: number) {
    return this.prisma.$transaction(async (tx) => {
      await tx.review.deleteMany({ where: { userId: id } });
      return tx.user.delete({ where: { id } });
    })
      .catch((error: unknown) => throwPrismaHttpException(error, 'User'));
  }
}
