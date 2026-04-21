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
import { AuthorsService } from '../authors.service';
import { CreateAuthorInput } from './create-author.input';
import { UpdateAuthorInput } from './update-author.input';
import { AuthorType } from './author.type';

@Resolver(() => AuthorType)
export class AuthorsResolver {
  constructor(private readonly authorsService: AuthorsService) {}

  @Query(() => [AuthorType], { name: 'authors', description: 'Список авторов' })
  async authors(@Args() pagination: PaginationArgs) {
    const hasPagination = pagination.page !== undefined || pagination.limit !== undefined;
    if (!hasPagination) {
      return this.authorsService.findAll();
    }

    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 10;
    const result = await this.authorsService.findAllPaginated(page, limit);

    return result.items;
  }

  @Query(() => AuthorType, { name: 'author', description: 'Автор по идентификатору' })
  author(
    @Args('id', {
      type: () => Int,
      description: 'Идентификатор автора',
    })
    id: number,
  ) {
    return this.authorsService.findOneOrThrow(id);
  }

  @ResolveField(() => [BookType], { name: 'books', description: 'Книги автора' })
  async books(@Parent() author: AuthorType, @Args() pagination: PaginationArgs) {
    const hasPagination = pagination.page !== undefined || pagination.limit !== undefined;
    if (!hasPagination) {
      return this.authorsService.findBooks(author.id);
    }

    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 10;
    const result = await this.authorsService.findBooksPaginated(author.id, page, limit);

    return result.items;
  }

  @Mutation(() => AuthorType, {
    name: 'createAuthor',
    description: 'Создание нового автора',
  })
  createAuthor(
    @Args('input', {
      type: () => CreateAuthorInput,
      description: 'Данные автора для создания',
    })
    input: CreateAuthorInput,
  ) {
    return this.authorsService.create(input);
  }

  @Mutation(() => AuthorType, {
    name: 'updateAuthor',
    description: 'Обновление автора',
  })
  updateAuthor(
    @Args('id', {
      type: () => Int,
      description: 'Идентификатор автора',
    })
    id: number,
    @Args('input', {
      type: () => UpdateAuthorInput,
      description: 'Данные автора для обновления',
    })
    input: UpdateAuthorInput,
  ) {
    return this.authorsService.update(id, input);
  }

  @Mutation(() => AuthorType, {
    name: 'removeAuthor',
    description: 'Удаление автора',
  })
  removeAuthor(
    @Args('id', {
      type: () => Int,
      description: 'Идентификатор автора',
    })
    id: number,
  ) {
    return this.authorsService.remove(id);
  }
}
