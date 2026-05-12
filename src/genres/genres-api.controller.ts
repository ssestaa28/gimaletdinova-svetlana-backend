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
  BookResponseDto,
  GenreResponseDto,
  GenreSummaryDto,
} from '../common/dto/api-response.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { IdBookIdParamDto, IdParamDto } from '../common/dto/route-params.dto';
import { buildPaginationLinkHeader } from '../common/pagination-link';
import { GenresService } from './genres.service';
import { CreateGenreDto } from './dto/create-genre.dto';
import { UpdateGenreDto } from './dto/update-genre.dto';

@Controller('api/genres')
@ApiTags('genres')
export class GenresApiController {
  constructor(private readonly genresService: GenresService) {}

  @PublicAccess()
  @Get()
  @ApiOperation({ summary: 'Get paginated genres list' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiOkResponse({ type: GenreResponseDto, isArray: true })
  @ApiBadRequestResponse({ description: 'Invalid pagination query' })
  async findAll(
    @Query() query: PaginationQueryDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const result = await this.genresService.findAllPaginated(page, limit);
    const link = buildPaginationLinkHeader(request, page, limit, result.total);

    if (link) {
      response.setHeader('Link', link);
    }

    return result.items;
  }

  @PublicAccess()
  @Get(':id')
  @ApiOperation({ summary: 'Get one genre by id' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ type: GenreResponseDto })
  @ApiNotFoundResponse({ description: 'Genre not found' })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  async findOne(@Param() params: IdParamDto) {
    return this.genresService.findOneOrThrow(params.id);
  }

  @PublicAccess()
  @Get(':id/books')
  @ApiOperation({ summary: 'Get paginated books for genre' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiOkResponse({ type: BookResponseDto, isArray: true })
  @ApiNotFoundResponse({ description: 'Genre not found' })
  @ApiBadRequestResponse({ description: 'Invalid path/query parameters' })
  async findBooks(
    @Param() params: IdParamDto,
    @Query() query: PaginationQueryDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.genresService.findOneOrThrow(params.id);
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const result = await this.genresService.findBooksPaginated(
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
  @ApiOperation({ summary: 'Get one book from genre' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiParam({ name: 'bookId', type: Number, example: 2 })
  @ApiOkResponse({ type: BookResponseDto })
  @ApiNotFoundResponse({ description: 'Genre or book not found' })
  @ApiBadRequestResponse({ description: 'Invalid path parameters' })
  async findBook(@Param() params: IdBookIdParamDto) {
    await this.genresService.findOneOrThrow(params.id);
    return this.genresService.findBookOrThrow(params.id, params.bookId);
  }

  @ApiCookieAuth('sAccessToken')
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @Post()
  @ApiOperation({ summary: 'Create genre' })
  @ApiBody({ type: CreateGenreDto })
  @ApiCreatedResponse({ type: GenreSummaryDto })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiConflictResponse({ description: 'Genre already exists' })
  create(@Body() createGenreDto: CreateGenreDto) {
    return this.genresService.create(createGenreDto);
  }

  @ApiCookieAuth('sAccessToken')
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @Patch(':id')
  @ApiOperation({ summary: 'Update genre' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody({ type: UpdateGenreDto })
  @ApiOkResponse({ type: GenreSummaryDto })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiNotFoundResponse({ description: 'Genre not found' })
  @ApiConflictResponse({ description: 'Genre conflict' })
  update(@Param() params: IdParamDto, @Body() updateGenreDto: UpdateGenreDto) {
    return this.genresService.update(params.id, updateGenreDto);
  }

  @ApiCookieAuth('sAccessToken')
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @Roles('admin')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete genre' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ type: GenreSummaryDto })
  @ApiNotFoundResponse({ description: 'Genre not found' })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  remove(@Param() params: IdParamDto) {
    return this.genresService.remove(params.id);
  }
}



