import {
  Args,
  Int,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { BookType } from '../../books/graphql/book.type';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { UserType } from '../../users/graphql/user.type';
import { ReviewsService } from '../reviews.service';
import { CreateReviewInput } from './create-review.input';
import { UpdateReviewInput } from './update-review.input';
import { ReviewType } from './review.type';

@Resolver(() => ReviewType)
export class ReviewsResolver {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Query(() => [ReviewType], { name: 'reviews', description: 'Список отзывов' })
  async reviews(@Args() pagination: PaginationArgs) {
    const hasPagination = pagination.page !== undefined || pagination.limit !== undefined;
    if (!hasPagination) {
      return this.reviewsService.findAll();
    }

    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 10;
    const result = await this.reviewsService.findAllPaginated(page, limit);

    return result.items;
  }

  @Query(() => ReviewType, { name: 'review', description: 'Отзыв по идентификатору' })
  review(
    @Args('id', {
      type: () => Int,
      description: 'Идентификатор отзыва',
    })
    id: number,
  ) {
    return this.reviewsService.findOneOrThrow(id);
  }

  @ResolveField(() => UserType, { name: 'user', description: 'Пользователь, оставивший отзыв' })
  user(@Parent() review: ReviewType) {
    return this.reviewsService.findUserById(review.userId);
  }

  @ResolveField(() => BookType, { name: 'book', description: 'Книга, к которой относится отзыв' })
  book(@Parent() review: ReviewType) {
    return this.reviewsService.findBookById(review.bookId);
  }

  @Mutation(() => ReviewType, {
    name: 'createReview',
    description: 'Создание нового отзыва',
  })
  createReview(
    @Args('input', {
      type: () => CreateReviewInput,
      description: 'Данные отзыва для создания',
    })
    input: CreateReviewInput,
  ) {
    return this.reviewsService.create(input);
  }

  @Mutation(() => ReviewType, {
    name: 'updateReview',
    description: 'Обновление отзыва',
  })
  updateReview(
    @Args('id', {
      type: () => Int,
      description: 'Идентификатор отзыва',
    })
    id: number,
    @Args('input', {
      type: () => UpdateReviewInput,
      description: 'Данные отзыва для обновления',
    })
    input: UpdateReviewInput,
  ) {
    return this.reviewsService.update(id, input);
  }

  @Mutation(() => ReviewType, {
    name: 'removeReview',
    description: 'Удаление отзыва',
  })
  removeReview(
    @Args('id', {
      type: () => Int,
      description: 'Идентификатор отзыва',
    })
    id: number,
  ) {
    return this.reviewsService.remove(id);
  }
}
