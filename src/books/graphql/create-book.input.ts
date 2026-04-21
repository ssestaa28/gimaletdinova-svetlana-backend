import { Field, InputType, Int } from '@nestjs/graphql';
import {
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

@InputType({ description: 'Данные для создания книги' })
export class CreateBookInput {
  @Field({ description: 'Название книги' })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title!: string;

  @Field({ nullable: true, description: 'Описание книги' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @Field(() => Int, { nullable: true, description: 'Год публикации книги' })
  @IsOptional()
  @IsInt()
  @Min(0)
  publishYear?: number;

  @Field(() => Int, { description: 'Идентификатор автора книги' })
  @IsInt()
  @Min(1)
  authorId!: number;

  @Field(() => Int, { description: 'Идентификатор жанра книги' })
  @IsInt()
  @Min(1)
  genreId!: number;
}
