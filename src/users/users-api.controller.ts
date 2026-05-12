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
  UserResponseDto,
  UserSummaryDto,
} from '../common/dto/api-response.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { IdParamDto, IdReviewIdParamDto } from '../common/dto/route-params.dto';
import { buildPaginationLinkHeader } from '../common/pagination-link';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('api/users')
@ApiTags('users')
export class UsersApiController {
  constructor(private readonly usersService: UsersService) {}

  @PublicAccess()
  @Get()
  @ApiOperation({ summary: 'Get paginated users list' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiOkResponse({ type: UserSummaryDto, isArray: true })
  @ApiBadRequestResponse({ description: 'Invalid pagination query' })
  async findAll(
    @Query() query: PaginationQueryDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const result = await this.usersService.findAllPaginated(page, limit);
    const link = buildPaginationLinkHeader(request, page, limit, result.total);

    if (link) {
      response.setHeader('Link', link);
    }

    return result.items;
  }

  @PublicAccess()
  @Get(':id')
  @ApiOperation({ summary: 'Get one user by id' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ type: UserResponseDto })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  async findOne(@Param() params: IdParamDto) {
    return this.usersService.findOneOrThrow(params.id);
  }

  @PublicAccess()
  @Get(':id/reviews')
  @ApiOperation({ summary: 'Get paginated reviews for user' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiOkResponse({ type: ReviewResponseDto, isArray: true })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiBadRequestResponse({ description: 'Invalid path/query parameters' })
  async findReviews(
    @Param() params: IdParamDto,
    @Query() query: PaginationQueryDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.usersService.findOneOrThrow(params.id);
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const result = await this.usersService.findReviewsPaginated(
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
  @ApiOperation({ summary: 'Get one review from user' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiParam({ name: 'reviewId', type: Number, example: 5 })
  @ApiOkResponse({ type: ReviewResponseDto })
  @ApiNotFoundResponse({ description: 'User or review not found' })
  @ApiBadRequestResponse({ description: 'Invalid path parameters' })
  async findReview(@Param() params: IdReviewIdParamDto) {
    await this.usersService.findOneOrThrow(params.id);
    return this.usersService.findReviewOrThrow(params.id, params.reviewId);
  }

  @ApiCookieAuth('sAccessToken')
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @Roles('admin')
  @Post()
  @ApiOperation({ summary: 'Create user' })
  @ApiBody({ type: CreateUserDto })
  @ApiCreatedResponse({ type: UserSummaryDto })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiConflictResponse({ description: 'User already exists' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @ApiCookieAuth('sAccessToken')
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @Roles('admin')
  @Patch(':id')
  @ApiOperation({ summary: 'Update user' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody({ type: UpdateUserDto })
  @ApiOkResponse({ type: UserSummaryDto })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiConflictResponse({ description: 'User conflict' })
  update(@Param() params: IdParamDto, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(params.id, updateUserDto);
  }

  @ApiCookieAuth('sAccessToken')
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @Roles('admin')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete user' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ type: UserSummaryDto })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  remove(@Param() params: IdParamDto) {
    return this.usersService.remove(params.id);
  }
}



