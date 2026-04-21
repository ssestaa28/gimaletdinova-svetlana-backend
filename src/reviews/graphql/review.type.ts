import { Field, GraphQLISODateTime, Int, ObjectType } from '@nestjs/graphql';
import { BookType } from '../../books/graphql/book.type';
import { UserType } from '../../users/graphql/user.type';

@ObjectType({ description: 'Отзыв на книгу' })
export class ReviewType {
  @Field(() => Int, { description: 'Уникальный идентификатор отзыва' })
  id!: number;

  @Field(() => Int, { description: 'Оценка от 1 до 5' })
  rating!: number;

  @Field(() => String, { nullable: true, description: 'Текст комментария к отзыву' })
  comment!: string | null;

  @Field(() => Int, { description: 'Идентификатор пользователя' })
  userId!: number;

  @Field(() => Int, { description: 'Идентификатор книги' })
  bookId!: number;

  @Field(() => GraphQLISODateTime, { description: 'Дата и время создания отзыва' })
  createdAt!: Date;

  @Field(() => UserType, { description: 'Пользователь, оставивший отзыв' })
  user!: UserType;

  @Field(() => BookType, { description: 'Книга, к которой относится отзыв' })
  book!: BookType;
}
