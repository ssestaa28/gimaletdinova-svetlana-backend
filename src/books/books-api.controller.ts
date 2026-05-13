import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Headers,
  ParseFilePipeBuilder,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { PublicAccess } from '../auth/public-access.decorator';
import { Roles } from '../auth/roles.decorator';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConsumes,
  ApiHeader,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNotModifiedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import {
  BookResponseDto,
  BookSummaryDto,
  ReviewResponseDto,
} from '../common/dto/api-response.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { IdParamDto, IdReviewIdParamDto } from '../common/dto/route-params.dto';
import { buildPaginationLinkHeader } from '../common/pagination-link';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Controller('api/books')
@ApiTags('books')
export class BooksApiController {
  constructor(private readonly booksService: BooksService) {}

  @PublicAccess()
  @Get()
  @Header('Cache-Control', 'public, max-age=3600, must-revalidate')
  @ApiOperation({ summary: 'Get paginated books list' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiOkResponse({
    description: 'Paginated books list. Use Link header for prev/next.',
    type: BookResponseDto,
    isArray: true,
  })
  @ApiHeader({
    name: 'If-None-Match',
    required: false,
    description: 'ETag from previous response to validate cache',
  })
  @ApiNotModifiedResponse({ description: 'Not Modified (ETag matched)' })
  @ApiBadRequestResponse({ description: 'Invalid pagination query' })
  async findAll(
    @Query() query: PaginationQueryDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const result = await this.booksService.findAllPaginated(page, limit);
    const link = buildPaginationLinkHeader(request, page, limit, result.total);

    if (link) {
      response.setHeader('Link', link);
    }

    return result.items;
  }

  @PublicAccess()
  @Get(':id')
  @Header('Cache-Control', 'public, max-age=3600, must-revalidate')
  @ApiOperation({ summary: 'Get one book by id' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ type: BookResponseDto })
  @ApiHeader({
    name: 'If-None-Match',
    required: false,
    description: 'ETag from previous response to validate cache',
  })
  @ApiNotModifiedResponse({ description: 'Not Modified (ETag matched)' })
  @ApiNotFoundResponse({ description: 'Book not found' })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  async findOne(@Param() params: IdParamDto) {
    return this.booksService.findOneOrThrow(params.id);
  }

  @PublicAccess()
  @Get(':id/reviews')
  @Header('Cache-Control', 'public, max-age=3600, must-revalidate')
  @ApiOperation({ summary: 'Get paginated reviews for book' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiOkResponse({
    description: 'Paginated reviews for a book. Use Link header for prev/next.',
    type: ReviewResponseDto,
    isArray: true,
  })
  @ApiHeader({
    name: 'If-None-Match',
    required: false,
    description: 'ETag from previous response to validate cache',
  })
  @ApiNotModifiedResponse({ description: 'Not Modified (ETag matched)' })
  @ApiNotFoundResponse({ description: 'Book not found' })
  @ApiBadRequestResponse({ description: 'Invalid path/query parameters' })
  async findReviews(
    @Param() params: IdParamDto,
    @Query() query: PaginationQueryDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.booksService.findOneOrThrow(params.id);
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const result = await this.booksService.findReviewsPaginated(
      params.id,
      page,
      limit,
    );
    const link = buildPaginationLinkHeader(request, page, limit, result.total);

    if (link) {
      response.setHeader('Link', link);
    }

    return result.items;
  }

  @PublicAccess()
  @Get(':id/reviews/:reviewId')
  @Header('Cache-Control', 'public, max-age=3600, must-revalidate')
  @ApiOperation({ summary: 'Get one review from a book' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiParam({ name: 'reviewId', type: Number, example: 5 })
  @ApiOkResponse({ type: ReviewResponseDto })
  @ApiHeader({
    name: 'If-None-Match',
    required: false,
    description: 'ETag from previous response to validate cache',
  })
  @ApiNotModifiedResponse({ description: 'Not Modified (ETag matched)' })
  @ApiNotFoundResponse({ description: 'Book or review not found' })
  @ApiBadRequestResponse({ description: 'Invalid path parameters' })
  async findReview(@Param() params: IdReviewIdParamDto) {
    await this.booksService.findOneOrThrow(params.id);
    return this.booksService.findReviewOrThrow(params.id, params.reviewId);
  }

  @ApiCookieAuth('sAccessToken')
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @Post()
  @ApiOperation({ summary: 'Create book' })
  @ApiHeader({
    name: 'Idempotency-Key',
    required: true,
    description: 'Unique key for safely retrying the same create operation',
  })
  @ApiBody({ type: CreateBookDto })
  @ApiCreatedResponse({ type: BookSummaryDto })
  @ApiBadRequestResponse({ description: 'Validation failed or invalid relation ids' })
  @ApiConflictResponse({
    description: 'Idempotency-Key is reused with a different request body',
  })
  create(
    @Body() createBookDto: CreateBookDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    if (!idempotencyKey || !idempotencyKey.trim()) {
      throw new BadRequestException('Idempotency-Key header is required');
    }

    return this.booksService.createIdempotent(
      createBookDto,
      idempotencyKey.trim(),
    );
  }

  @ApiCookieAuth('sAccessToken')
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @Patch(':id')
  @ApiOperation({ summary: 'Update book' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody({ type: UpdateBookDto })
  @ApiOkResponse({ type: BookSummaryDto })
  @ApiBadRequestResponse({ description: 'Validation failed or invalid relation ids' })
  @ApiNotFoundResponse({ description: 'Book not found' })
  @ApiConflictResponse({ description: 'Conflict while updating book' })
  update(@Param() params: IdParamDto, @Body() updateBookDto: UpdateBookDto) {
    return this.booksService.update(params.id, updateBookDto);
  }

  @ApiCookieAuth('sAccessToken')
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @Roles('admin')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete book' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ type: BookSummaryDto })
  @ApiNotFoundResponse({ description: 'Book not found' })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  remove(@Param() params: IdParamDto) {
    return this.booksService.remove(params.id);
  }

  @ApiCookieAuth('sAccessToken')
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @Post(':id/cover')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload book cover to S3-compatible storage' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
      required: ['file'],
    },
  })
  @ApiOkResponse({ type: BookSummaryDto })
  @ApiBadRequestResponse({ description: 'Invalid file or id' })
  @ApiNotFoundResponse({ description: 'Book not found' })
  async uploadCover(
    @Param() params: IdParamDto,
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addMaxSizeValidator({ maxSize: 5 * 1024 * 1024 })
        .addFileTypeValidator({ fileType: /^image\/(jpeg|png|webp)$/ })
        .build({
          errorHttpStatusCode: 400,
          fileIsRequired: true,
          exceptionFactory: (error) => new BadRequestException(error),
        }),
    )
    file: Express.Multer.File,
  ) {
    return this.booksService.uploadCover(params.id, file);
  }
}
