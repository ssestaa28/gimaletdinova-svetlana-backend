import { Field, InputType, Int } from '@nestjs/graphql';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

@InputType({ description: 'Данные для создания отзыва' })
export class CreateReviewInput {
  @Field(() => Int, { description: 'Оценка от 1 до 5' })
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @Field({ nullable: true, description: 'Текст комментария к отзыву' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  comment?: string;

  @Field(() => Int, { description: 'Идентификатор пользователя' })
  @IsInt()
  @Min(1)
  userId!: number;

  @Field(() => Int, { description: 'Идентификатор книги' })
  @IsInt()
  @Min(1)
  bookId!: number;
}
