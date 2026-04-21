import {
  Args,
  Int,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { ReviewType } from '../../reviews/graphql/review.type';
import { UsersService } from '../users.service';
import { CreateUserInput } from './create-user.input';
import { UpdateUserInput } from './update-user.input';
import { UserType } from './user.type';

@Resolver(() => UserType)
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  @Query(() => [UserType], { name: 'users', description: 'Список пользователей' })
  async users(@Args() pagination: PaginationArgs) {
    const hasPagination = pagination.page !== undefined || pagination.limit !== undefined;
    if (!hasPagination) {
      return this.usersService.findAll();
    }

    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 10;
    const result = await this.usersService.findAllPaginated(page, limit);

    return result.items;
  }

  @Query(() => UserType, { name: 'user', description: 'Пользователь по идентификатору' })
  user(
    @Args('id', {
      type: () => Int,
      description: 'Идентификатор пользователя',
    })
    id: number,
  ) {
    return this.usersService.findOneOrThrow(id);
  }

  @ResolveField(() => [ReviewType], { name: 'reviews', description: 'Отзывы пользователя' })
  async reviews(@Parent() user: UserType, @Args() pagination: PaginationArgs) {
    const hasPagination = pagination.page !== undefined || pagination.limit !== undefined;
    if (!hasPagination) {
      return this.usersService.findReviews(user.id);
    }

    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 10;
    const result = await this.usersService.findReviewsPaginated(user.id, page, limit);

    return result.items;
  }

  @Mutation(() => UserType, {
    name: 'createUser',
    description: 'Создание нового пользователя',
  })
  createUser(
    @Args('input', {
      type: () => CreateUserInput,
      description: 'Данные пользователя для создания',
    })
    input: CreateUserInput,
  ) {
    return this.usersService.create(input);
  }

  @Mutation(() => UserType, {
    name: 'updateUser',
    description: 'Обновление пользователя',
  })
  updateUser(
    @Args('id', {
      type: () => Int,
      description: 'Идентификатор пользователя',
    })
    id: number,
    @Args('input', {
      type: () => UpdateUserInput,
      description: 'Данные пользователя для обновления',
    })
    input: UpdateUserInput,
  ) {
    return this.usersService.update(id, input);
  }

  @Mutation(() => UserType, {
    name: 'removeUser',
    description: 'Удаление пользователя',
  })
  removeUser(
    @Args('id', {
      type: () => Int,
      description: 'Идентификатор пользователя',
    })
    id: number,
  ) {
    return this.usersService.remove(id);
  }
}
