import { InputType, PartialType } from '@nestjs/graphql';
import { CreateUserInput } from './create-user.input';

@InputType({ description: 'Данные для обновления пользователя' })
export class UpdateUserInput extends PartialType(CreateUserInput) {}
