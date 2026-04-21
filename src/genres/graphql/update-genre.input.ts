import { InputType, PartialType } from '@nestjs/graphql';
import { CreateGenreInput } from './create-genre.input';

@InputType({ description: 'Данные для обновления жанра' })
export class UpdateGenreInput extends PartialType(CreateGenreInput) {}
