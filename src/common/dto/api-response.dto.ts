import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AuthorSummaryDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Ray Bradbury' })
  name!: string;

  @ApiPropertyOptional({ example: 'American science-fiction writer', nullable: true })
  bio?: string | null;

  @ApiProperty({ example: '2026-03-20T12:00:00.000Z' })
  createdAt!: string;
}

export class GenreSummaryDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Science Fiction' })
  name!: string;

  @ApiProperty({ example: '2026-03-20T12:00:00.000Z' })
  createdAt!: string;
}

export class BookSummaryDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Dandelion Wine' })
  title!: string;

  @ApiPropertyOptional({ example: 'A nostalgic novel set in summer', nullable: true })
  description?: string | null;

  @ApiPropertyOptional({ example: 1957, nullable: true })
  publishYear?: number | null;

  @ApiPropertyOptional({
    example: 'https://storage.yandexcloud.net/my-bucket/books/1/1713901200000-123.jpg',
    nullable: true,
  })
  coverUrl?: string | null;

  @ApiProperty({ example: 1 })
  authorId!: number;

  @ApiProperty({ example: 1 })
  genreId!: number;

  @ApiProperty({ example: '2026-03-20T12:00:00.000Z' })
  createdAt!: string;
}

export class UserSummaryDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Alice Walker' })
  name!: string;

  @ApiProperty({ example: 'alice@example.com' })
  email!: string;

  @ApiProperty({ example: '2026-03-20T12:00:00.000Z' })
  createdAt!: string;
}

export class ReviewSummaryDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 5 })
  rating!: number;

  @ApiPropertyOptional({ example: 'Excellent book!', nullable: true })
  comment?: string | null;

  @ApiProperty({ example: 1 })
  userId!: number;

  @ApiProperty({ example: 1 })
  bookId!: number;

  @ApiProperty({ example: '2026-03-20T12:00:00.000Z' })
  createdAt!: string;
}

export class BookResponseDto extends BookSummaryDto {
  @ApiProperty({ type: () => AuthorSummaryDto })
  author!: AuthorSummaryDto;

  @ApiProperty({ type: () => GenreSummaryDto })
  genre!: GenreSummaryDto;
}

export class ReviewResponseDto extends ReviewSummaryDto {
  @ApiProperty({ type: () => UserSummaryDto })
  user!: UserSummaryDto;

  @ApiProperty({ type: () => BookSummaryDto })
  book!: BookSummaryDto;
}

export class AuthorResponseDto extends AuthorSummaryDto {
  @ApiProperty({ type: () => [BookSummaryDto] })
  books!: BookSummaryDto[];
}

export class GenreResponseDto extends GenreSummaryDto {
  @ApiProperty({ type: () => [BookSummaryDto] })
  books!: BookSummaryDto[];
}

export class UserReviewDto extends ReviewSummaryDto {
  @ApiProperty({ type: () => BookSummaryDto })
  book!: BookSummaryDto;
}

export class UserResponseDto extends UserSummaryDto {
  @ApiProperty({ type: () => [UserReviewDto] })
  reviews!: UserReviewDto[];
}
