import {
  Body,
  Controller,
  Delete,
  Get,
  ParseIntPipe,
  Param,
  Patch,
  Post,
  Redirect,
  Render,
} from '@nestjs/common';
import { PublicAccess } from '../auth/public-access.decorator';
import { Roles } from '../auth/roles.decorator';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewsService } from './reviews.service';
import { UpdateReviewDto } from './dto/update-review.dto';

type ReviewViewModel = {
  rating: number;
  ratingStars: string;
  ratingOutOfFive: number;
};

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @PublicAccess()
  @Get()
  @Render('reviews/index')
  async findAll() {
    const reviews = await this.reviewsService.findAll();
    return {
      title: 'Reviews',
      reviews: reviews.map((review) => this.withRatingMeta(review)),
      year: new Date().getFullYear(),
    };
  }

  @Get('add')
  @Roles('admin')
  @Render('reviews/add')
  async addForm() {
    const [users, books] = await this.reviewsService.getFormData();
    return {
      title: 'Add Review',
      users,
      books,
      ratingOptions: this.buildRatingOptions(),
      year: new Date().getFullYear(),
    };
  }

  @Get(':id/edit')
  @Roles('admin')
  @Render('reviews/edit')
  async editForm(@Param('id', ParseIntPipe) id: number) {
    const formData = await this.reviewsService.getEditFormDataOrThrow(id);

    return {
      title: `Edit Review #${formData.review.id}`,
      review: this.withRatingMeta(formData.review),
      users: formData.users,
      books: formData.books,
      ratingOptions: this.buildRatingOptions(formData.review.rating),
      year: new Date().getFullYear(),
    };
  }

  @PublicAccess()
  @Get(':id')
  @Render('reviews/show')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const review = await this.reviewsService.findOneOrThrow(id);
    return {
      title: `Review #${review.id}`,
      review: this.withRatingMeta(review),
      year: new Date().getFullYear(),
    };
  }

  @Post()
  @Roles('admin')
  @Redirect('/reviews')
  async create(@Body() createReviewDto: CreateReviewDto) {
    const created = await this.reviewsService.create(createReviewDto);
    return { url: `/reviews/${created.id}` };
  }

  @Post(':id/edit')
  @Roles('admin')
  @Redirect('/reviews')
  async updateForm(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateReviewDto: UpdateReviewDto,
  ) {
    await this.reviewsService.update(id, updateReviewDto);
    return { url: `/reviews/${id}` };
  }

  @Post(':id/delete')
  @Roles('admin')
  @Redirect('/reviews')
  removeForm(@Param('id', ParseIntPipe) id: number) {
    return this.reviewsService.remove(id);
  }

  @Patch(':id')
  updateApi(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateReviewDto: UpdateReviewDto,
  ) {
    return this.reviewsService.update(id, updateReviewDto);
  }

  @Delete(':id')
  removeApi(@Param('id', ParseIntPipe) id: number) {
    return this.reviewsService.remove(id);
  }

  private buildRatingOptions(currentRating?: number) {
    return [5, 4, 3, 2, 1].map((value) => ({
      value,
      label: this.buildStars(value),
      checked: currentRating === value,
    }));
  }

  private withRatingMeta<T extends { rating: number }>(review: T): T & ReviewViewModel {
    const ratingOutOfFive = Math.max(1, Math.min(5, Number(review.rating) || 1));

    return {
      ...review,
      ratingStars: this.buildStars(ratingOutOfFive),
      ratingOutOfFive,
    };
  }

  private buildStars(rating: number): string {
    return `${'?'.repeat(rating)}${'?'.repeat(5 - rating)}`;
  }
}


