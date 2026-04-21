import { Field, GraphQLISODateTime, Int, ObjectType } from '@nestjs/graphql';
import { ReviewType } from '../../reviews/graphql/review.type';

@ObjectType({ description: 'Пользователь библиотеки' })
export class UserType {
  @Field(() => Int, { description: 'Уникальный идентификатор пользователя' })
  id!: number;

  @Field({ description: 'Имя пользователя' })
  name!: string;

  @Field({ description: 'Email пользователя' })
  email!: string;

  @Field(() => GraphQLISODateTime, { description: 'Дата и время создания пользователя' })
  createdAt!: Date;

  @Field(() => [ReviewType], { description: 'Отзывы пользователя' })
  reviews!: ReviewType[];
}
