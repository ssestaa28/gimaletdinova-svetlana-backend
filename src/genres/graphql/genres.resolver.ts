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
import { GenresService } from '../genres.service';
import { CreateGenreInput } from './create-genre.input';
import { UpdateGenreInput } from './update-genre.input';
import { GenreType } from './genre.type';

@Resolver(() => GenreType)
export class GenresResolver {
  constructor(private readonly genresService: GenresService) {}

  @Query(() => [GenreType], { name: 'genres', description: 'Список жанров' })
  async genres(@Args() pagination: PaginationArgs) {
    const hasPagination = pagination.page !== undefined || pagination.limit !== undefined;
    if (!hasPagination) {
      return this.genresService.findAll();
    }

    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 10;
    const result = await this.genresService.findAllPaginated(page, limit);

    return result.items;
  }

  @Query(() => GenreType, { name: 'genre', description: 'Жанр по идентификатору' })
  genre(
    @Args('id', {
      type: () => Int,
      description: 'Идентификатор жанра',
    })
    id: number,
  ) {
    return this.genresService.findOneOrThrow(id);
  }

  @ResolveField(() => [BookType], { name: 'books', description: 'Книги жанра' })
  async books(@Parent() genre: GenreType, @Args() pagination: PaginationArgs) {
    const hasPagination = pagination.page !== undefined || pagination.limit !== undefined;
    if (!hasPagination) {
      return this.genresService.findBooks(genre.id);
    }

    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 10;
    const result = await this.genresService.findBooksPaginated(genre.id, page, limit);

    return result.items;
  }

  @Mutation(() => GenreType, {
    name: 'createGenre',
    description: 'Создание нового жанра',
  })
  createGenre(
    @Args('input', {
      type: () => CreateGenreInput,
      description: 'Данные жанра для создания',
    })
    input: CreateGenreInput,
  ) {
    return this.genresService.create(input);
  }

  @Mutation(() => GenreType, {
    name: 'updateGenre',
    description: 'Обновление жанра',
  })
  updateGenre(
    @Args('id', {
      type: () => Int,
      description: 'Идентификатор жанра',
    })
    id: number,
    @Args('input', {
      type: () => UpdateGenreInput,
      description: 'Данные жанра для обновления',
    })
    input: UpdateGenreInput,
  ) {
    return this.genresService.update(id, input);
  }

  @Mutation(() => GenreType, {
    name: 'removeGenre',
    description: 'Удаление жанра',
  })
  removeGenre(
    @Args('id', {
      type: () => Int,
      description: 'Идентификатор жанра',
    })
    id: number,
  ) {
    return this.genresService.remove(id);
  }
}
