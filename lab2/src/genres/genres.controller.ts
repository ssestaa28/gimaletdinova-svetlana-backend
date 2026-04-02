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
import { CreateGenreDto } from './dto/create-genre.dto';
import { GenresService } from './genres.service';
import { UpdateGenreDto } from './dto/update-genre.dto';

@Controller('genres')
export class GenresController {
  constructor(private readonly genresService: GenresService) {}

  @Get()
  @Render('genres/index')
  async findAll() {
    const genres = await this.genresService.findAll();
    return {
      title: 'Genres',
      genres,
      year: new Date().getFullYear(),
    };
  }

  @Get('add')
  @Render('genres/add')
  addForm() {
    return {
      title: 'Add Genre',
      year: new Date().getFullYear(),
    };
  }

  @Get(':id/edit')
  @Render('genres/edit')
  async editForm(@Param('id', ParseIntPipe) id: number) {
    const genre = ensureFound(await this.genresService.findOne(id), 'Genre');
    return {
      title: `Edit Genre #${genre.id}`,
      genre,
      year: new Date().getFullYear(),
    };
  }

  @Get(':id')
  @Render('genres/show')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const genre = ensureFound(await this.genresService.findOne(id), 'Genre');
    return {
      title: `Genre #${genre.id}`,
      genre,
      year: new Date().getFullYear(),
    };
  }

  @Post()
  @Redirect('/genres')
  async create(@Body() createGenreDto: CreateGenreDto) {
    const created = await this.genresService.create(createGenreDto);
    return { url: `/genres/${created.id}` };
  }

  @Post(':id/edit')
  @Redirect('/genres')
  async updateForm(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateGenreDto: UpdateGenreDto,
  ) {
    await this.genresService.update(id, updateGenreDto);
    return { url: `/genres/${id}` };
  }

  @Post(':id/delete')
  @Redirect('/genres')
  removeForm(@Param('id', ParseIntPipe) id: number) {
    return this.genresService.remove(id);
  }

  @Patch(':id')
  updateApi(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateGenreDto: UpdateGenreDto,
  ) {
    return this.genresService.update(id, updateGenreDto);
  }

  @Delete(':id')
  removeApi(@Param('id', ParseIntPipe) id: number) {
    return this.genresService.remove(id);
  }
}
