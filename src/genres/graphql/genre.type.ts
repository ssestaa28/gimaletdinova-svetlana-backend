import { Field, GraphQLISODateTime, Int, ObjectType } from '@nestjs/graphql';
import { BookType } from '../../books/graphql/book.type';

@ObjectType({ description: 'Жанр книги' })
export class GenreType {
  @Field(() => Int, { description: 'Уникальный идентификатор жанра' })
  id!: number;

  @Field({ description: 'Название жанра' })
  name!: string;

  @Field(() => GraphQLISODateTime, { description: 'Дата и время создания жанра' })
  createdAt!: Date;

  @Field(() => [BookType], { description: 'Книги жанра' })
  books!: BookType[];
}
