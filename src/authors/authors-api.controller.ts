import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import { PublicAccess } from '../auth/public-access.decorator';
import { Roles } from '../auth/roles.decorator';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import {
  AuthorResponseDto,
  AuthorSummaryDto,
  BookResponseDto,
} from '../common/dto/api-response.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { IdBookIdParamDto, IdParamDto } from '../common/dto/route-params.dto';
import { buildPaginationLinkHeader } from '../common/pagination-link';
import { AuthorsService } from './authors.service';
import { CreateAuthorDto } from './dto/create-author.dto';
import { UpdateAuthorDto } from './dto/update-author.dto';

@Controller('api/authors')
@ApiTags('authors')
export class AuthorsApiController {
  constructor(private readonly authorsService: AuthorsService) {}

  @PublicAccess()
  @Get()
  @ApiOperation({ summary: 'Get paginated authors list' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiOkResponse({ type: AuthorResponseDto, isArray: true })
  @ApiBadRequestResponse({ description: 'Invalid pagination query' })
  async findAll(
    @Query() query: PaginationQueryDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const result = await this.authorsService.findAllPaginated(page, limit);
    const link = buildPaginationLinkHeader(request, page, limit, result.total);

    if (link) {
      response.setHeader('Link', link);
    }

    return result.items;
  }

  @PublicAccess()
  @Get(':id')
  @ApiOperation({ summary: 'Get one author by id' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ type: AuthorResponseDto })
  @ApiNotFoundResponse({ description: 'Author not found' })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  async findOne(@Param() params: IdParamDto) {
    return this.authorsService.findOneOrThrow(params.id);
  }

  @PublicAccess()
  @Get(':id/books')
  @ApiOperation({ summary: 'Get paginated books for author' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiOkResponse({ type: BookResponseDto, isArray: true })
  @ApiNotFoundResponse({ description: 'Author not found' })
  @ApiBadRequestResponse({ description: 'Invalid path/query parameters' })
  async findBooks(
    @Param() params: IdParamDto,
    @Query() query: PaginationQueryDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.authorsService.findOneOrThrow(params.id);
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const result = await this.authorsService.findBooksPaginated(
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
  @Get(':id/books/:bookId')
  @ApiOperation({ summary: 'Get one book from author' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiParam({ name: 'bookId', type: Number, example: 2 })
  @ApiOkResponse({ type: BookResponseDto })
  @ApiNotFoundResponse({ description: 'Author or book not found' })
  @ApiBadRequestResponse({ description: 'Invalid path parameters' })
  async findBook(@Param() params: IdBookIdParamDto) {
    await this.authorsService.findOneOrThrow(params.id);
    return this.authorsService.findBookOrThrow(params.id, params.bookId);
  }

  @ApiCookieAuth('sAccessToken')
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @Post()
  @ApiOperation({ summary: 'Create author' })
  @ApiBody({ type: CreateAuthorDto })
  @ApiCreatedResponse({ type: AuthorSummaryDto })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiConflictResponse({ description: 'Author conflict' })
  create(@Body() createAuthorDto: CreateAuthorDto) {
    return this.authorsService.create(createAuthorDto);
  }

  @ApiCookieAuth('sAccessToken')
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @Patch(':id')
  @ApiOperation({ summary: 'Update author' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody({ type: UpdateAuthorDto })
  @ApiOkResponse({ type: AuthorSummaryDto })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiNotFoundResponse({ description: 'Author not found' })
  @ApiConflictResponse({ description: 'Author conflict' })
  update(@Param() params: IdParamDto, @Body() updateAuthorDto: UpdateAuthorDto) {
    return this.authorsService.update(params.id, updateAuthorDto);
  }

  @ApiCookieAuth('sAccessToken')
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @Roles('admin')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete author' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ type: AuthorSummaryDto })
  @ApiNotFoundResponse({ description: 'Author not found' })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  remove(@Param() params: IdParamDto) {
    return this.authorsService.remove(params.id);
  }
}



