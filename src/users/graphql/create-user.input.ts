import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

@InputType({ description: 'Данные для создания пользователя' })
export class CreateUserInput {
  @Field({ description: 'Имя пользователя' })
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @Field({ description: 'Email пользователя' })
  @IsEmail()
  @MaxLength(200)
  email!: string;
}
