import { Field, GraphQLISODateTime, Int, ObjectType } from '@nestjs/graphql';
import { BookType } from '../../books/graphql/book.type';

@ObjectType({ description: 'Автор книг' })
export class AuthorType {
  @Field(() => Int, { description: 'Уникальный идентификатор автора' })
  id!: number;

  @Field({ description: 'Имя автора' })
  name!: string;

  @Field(() => String, { nullable: true, description: 'Краткая биография автора' })
  bio!: string | null;

  @Field(() => GraphQLISODateTime, { description: 'Дата и время создания автора' })
  createdAt!: Date;

  @Field(() => [BookType], { description: 'Книги автора' })
  books!: BookType[];
}
