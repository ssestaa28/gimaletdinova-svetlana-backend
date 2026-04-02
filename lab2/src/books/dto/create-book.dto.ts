import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateBookDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  publishYear?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  authorId!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  genreId!: number;
}
