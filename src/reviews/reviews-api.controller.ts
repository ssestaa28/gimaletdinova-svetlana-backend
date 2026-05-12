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
  ReviewResponseDto,
  ReviewSummaryDto,
} from '../common/dto/api-response.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { IdParamDto } from '../common/dto/route-params.dto';
import { buildPaginationLinkHeader } from '../common/pagination-link';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Controller('api/reviews')
@ApiTags('reviews')
export class ReviewsApiController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @PublicAccess()
  @Get()
  @ApiOperation({ summary: 'Get paginated reviews list' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiOkResponse({ type: ReviewResponseDto, isArray: true })
  @ApiBadRequestResponse({ description: 'Invalid pagination query' })
  async findAll(
    @Query() query: PaginationQueryDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const result = await this.reviewsService.findAllPaginated(page, limit);
    const link = buildPaginationLinkHeader(request, page, limit, result.total);

    if (link) {
      response.setHeader('Link', link);
    }

    return result.items;
  }

  @PublicAccess()
  @Get(':id')
  @ApiOperation({ summary: 'Get one review by id' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ type: ReviewResponseDto })
  @ApiNotFoundResponse({ description: 'Review not found' })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  async findOne(@Param() params: IdParamDto) {
    return this.reviewsService.findOneOrThrow(params.id);
  }

  @ApiCookieAuth('sAccessToken')
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @Post()
  @ApiOperation({ summary: 'Create review' })
  @ApiBody({ type: CreateReviewDto })
  @ApiCreatedResponse({ type: ReviewSummaryDto })
  @ApiBadRequestResponse({ description: 'Validation failed or invalid relation ids' })
  @ApiConflictResponse({ description: 'Review conflict' })
  create(@Body() createReviewDto: CreateReviewDto) {
    return this.reviewsService.create(createReviewDto);
  }

  @ApiCookieAuth('sAccessToken')
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @Patch(':id')
  @ApiOperation({ summary: 'Update review' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody({ type: UpdateReviewDto })
  @ApiOkResponse({ type: ReviewSummaryDto })
  @ApiBadRequestResponse({ description: 'Validation failed or invalid relation ids' })
  @ApiNotFoundResponse({ description: 'Review not found' })
  @ApiConflictResponse({ description: 'Review conflict' })
  update(@Param() params: IdParamDto, @Body() updateReviewDto: UpdateReviewDto) {
    return this.reviewsService.update(params.id, updateReviewDto);
  }

  @ApiCookieAuth('sAccessToken')
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @Roles('admin')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete review' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ type: ReviewSummaryDto })
  @ApiNotFoundResponse({ description: 'Review not found' })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  remove(@Param() params: IdParamDto) {
    return this.reviewsService.remove(params.id);
  }
}



