import { Field, InputType } from '@nestjs/graphql';
import { IsString, MaxLength, MinLength } from 'class-validator';

@InputType({ description: 'Данные для создания жанра' })
export class CreateGenreInput {
  @Field({ description: 'Название жанра' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name!: string;
}
