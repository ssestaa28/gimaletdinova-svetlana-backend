import { Field, InputType } from '@nestjs/graphql';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

@InputType({ description: 'Данные для создания автора' })
export class CreateAuthorInput {
  @Field({ description: 'Имя автора' })
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  name!: string;

  @Field({ nullable: true, description: 'Краткая биография автора' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  bio?: string;
}
