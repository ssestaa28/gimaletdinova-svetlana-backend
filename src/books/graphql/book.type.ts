import { Field, GraphQLISODateTime, Int, ObjectType } from '@nestjs/graphql';
import { AuthorType } from '../../authors/graphql/author.type';
import { GenreType } from '../../genres/graphql/genre.type';
import { ReviewType } from '../../reviews/graphql/review.type';

@ObjectType({ description: 'Книга в каталоге' })
export class BookType {
  @Field(() => Int, { description: 'Уникальный идентификатор книги' })
  id!: number;

  @Field({ description: 'Название книги' })
  title!: string;

  @Field(() => String, { nullable: true, description: 'Описание книги' })
  description!: string | null;

  @Field(() => Int, { nullable: true, description: 'Год публикации книги' })
  publishYear!: number | null;

  @Field(() => String, { nullable: true, description: 'URL обложки книги в объектном хранилище' })
  coverUrl!: string | null;

  @Field(() => Int, { description: 'Идентификатор автора книги' })
  authorId!: number;

  @Field(() => Int, { description: 'Идентификатор жанра книги' })
  genreId!: number;

  @Field(() => GraphQLISODateTime, { description: 'Дата и время создания книги' })
  createdAt!: Date;

  @Field(() => AuthorType, { description: 'Автор книги' })
  author!: AuthorType;

  @Field(() => GenreType, { description: 'Жанр книги' })
  genre!: GenreType;

  @Field(() => [ReviewType], { description: 'Отзывы о книге' })
  reviews!: ReviewType[];
}
