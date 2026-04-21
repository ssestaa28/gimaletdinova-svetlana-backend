import { InputType, PartialType } from '@nestjs/graphql';
import { CreateBookInput } from './create-book.input';

@InputType({ description: 'Данные для обновления книги' })
export class UpdateBookInput extends PartialType(CreateBookInput) {}
