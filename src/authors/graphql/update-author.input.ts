import { InputType, PartialType } from '@nestjs/graphql';
import { CreateAuthorInput } from './create-author.input';

@InputType({ description: 'Данные для обновления автора' })
export class UpdateAuthorInput extends PartialType(CreateAuthorInput) {}
