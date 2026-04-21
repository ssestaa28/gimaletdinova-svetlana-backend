import {
  Args,
  Int,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { AuthorType } from '../../authors/graphql/author.type';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { GenreType } from '../../genres/graphql/genre.type';
import { ReviewType } from '../../reviews/graphql/review.type';
import { BooksService } from '../books.service';
import { CreateBookInput } from './create-book.input';
import { UpdateBookInput } from './update-book.input';
import { BookType } from './book.type';

@Resolver(() => BookType)
export class BooksResolver {
  constructor(private readonly booksService: BooksService) {}

  @Query(() => [BookType], { name: 'books', description: 'Список книг' })
  async books(@Args() pagination: PaginationArgs) {
    const hasPagination = pagination.page !== undefined || pagination.limit !== undefined;
    if (!hasPagination) {
      return this.booksService.findAll();
    }

    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 10;
    const result = await this.booksService.findAllPaginated(page, limit);

    return result.items;
  }

  @Query(() => BookType, { name: 'book', description: 'Книга по идентификатору' })
  book(
    @Args('id', {
      type: () => Int,
      description: 'Идентификатор книги',
    })
    id: number,
  ) {
    return this.booksService.findOneOrThrow(id);
  }

  @ResolveField(() => AuthorType, { name: 'author', description: 'Автор книги' })
  async author(@Parent() book: BookType) {
    return this.booksService.findAuthorById(book.authorId);
  }

  @ResolveField(() => GenreType, { name: 'genre', description: 'Жанр книги' })
  async genre(@Parent() book: BookType) {
    return this.booksService.findGenreById(book.genreId);
  }

  @ResolveField(() => [ReviewType], { name: 'reviews', description: 'Отзывы о книге' })
  async reviews(@Parent() book: BookType, @Args() pagination: PaginationArgs) {
    const hasPagination = pagination.page !== undefined || pagination.limit !== undefined;
    if (!hasPagination) {
      return this.booksService.findReviews(book.id);
    }

    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 10;
    const result = await this.booksService.findReviewsPaginated(book.id, page, limit);

    return result.items;
  }

  @Mutation(() => BookType, {
    name: 'createBook',
    description: 'Создание новой книги',
  })
  createBook(
    @Args('input', {
      type: () => CreateBookInput,
      description: 'Данные книги для создания',
    })
    input: CreateBookInput,
  ) {
    return this.booksService.create(input);
  }

  @Mutation(() => BookType, {
    name: 'updateBook',
    description: 'Обновление книги',
  })
  updateBook(
    @Args('id', {
      type: () => Int,
      description: 'Идентификатор книги',
    })
    id: number,
    @Args('input', {
      type: () => UpdateBookInput,
      description: 'Данные книги для обновления',
    })
    input: UpdateBookInput,
  ) {
    return this.booksService.update(id, input);
  }

  @Mutation(() => BookType, {
    name: 'removeBook',
    description: 'Удаление книги',
  })
  removeBook(
    @Args('id', {
      type: () => Int,
      description: 'Идентификатор книги',
    })
    id: number,
  ) {
    return this.booksService.remove(id);
  }
}
