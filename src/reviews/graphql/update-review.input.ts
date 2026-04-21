import { InputType, PartialType } from '@nestjs/graphql';
import { CreateReviewInput } from './create-review.input';

@InputType({ description: 'Данные для обновления отзыва' })
export class UpdateReviewInput extends PartialType(CreateReviewInput) {}
