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
import { ensureFound } from '../common/ensure-found';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewsService } from './reviews.service';
import { UpdateReviewDto } from './dto/update-review.dto';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  @Render('reviews/index')
  async findAll() {
    const reviews = await this.reviewsService.findAll();
    return {
      title: 'Reviews',
      reviews,
      year: new Date().getFullYear(),
    };
  }

  @Get('add')
  @Render('reviews/add')
  async addForm() {
    const [users, books] = await this.reviewsService.getFormData();
    return {
      title: 'Add Review',
      users,
      books,
      year: new Date().getFullYear(),
    };
  }

  @Get(':id/edit')
  @Render('reviews/edit')
  async editForm(@Param('id', ParseIntPipe) id: number) {
    const formData = ensureFound(
      await this.reviewsService.getEditFormData(id),
      'Review',
    );

    return {
      title: `Edit Review #${formData.review.id}`,
      review: formData.review,
      users: formData.users,
      books: formData.books,
      year: new Date().getFullYear(),
    };
  }

  @Get(':id')
  @Render('reviews/show')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const review = ensureFound(await this.reviewsService.findOne(id), 'Review');
    return {
      title: `Review #${review.id}`,
      review,
      year: new Date().getFullYear(),
    };
  }

  @Post()
  @Redirect('/reviews')
  async create(@Body() createReviewDto: CreateReviewDto) {
    const created = await this.reviewsService.create(createReviewDto);
    return { url: `/reviews/${created.id}` };
  }

  @Post(':id/edit')
  @Redirect('/reviews')
  async updateForm(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateReviewDto: UpdateReviewDto,
  ) {
    await this.reviewsService.update(id, updateReviewDto);
    return { url: `/reviews/${id}` };
  }

  @Post(':id/delete')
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
}
