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
import { CreateAuthorDto } from './dto/create-author.dto';
import { AuthorsService } from './authors.service';
import { UpdateAuthorDto } from './dto/update-author.dto';

@Controller('authors')
export class AuthorsController {
  constructor(private readonly authorsService: AuthorsService) {}

  @Get()
  @Render('authors/index')
  async findAll() {
    const authors = await this.authorsService.findAll();
    return {
      title: 'Authors',
      authors,
      year: new Date().getFullYear(),
    };
  }

  @Get('add')
  @Render('authors/add')
  addForm() {
    return {
      title: 'Add Author',
      year: new Date().getFullYear(),
    };
  }

  @Get(':id/edit')
  @Render('authors/edit')
  async editForm(@Param('id', ParseIntPipe) id: number) {
    const author = ensureFound(await this.authorsService.findOne(id), 'Author');

    return {
      title: `Edit Author #${author.id}`,
      author,
      year: new Date().getFullYear(),
    };
  }

  @Get(':id')
  @Render('authors/show')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const author = ensureFound(await this.authorsService.findOne(id), 'Author');
    return {
      title: `Author #${author.id}`,
      author,
      year: new Date().getFullYear(),
    };
  }

  @Post()
  @Redirect('/authors')
  async create(@Body() createAuthorDto: CreateAuthorDto) {
    const created = await this.authorsService.create(createAuthorDto);
    return { url: `/authors/${created.id}` };
  }

  @Post(':id/edit')
  @Redirect('/authors')
  async updateForm(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAuthorDto: UpdateAuthorDto,
  ) {
    await this.authorsService.update(id, updateAuthorDto);
    return { url: `/authors/${id}` };
  }

  @Post(':id/delete')
  @Redirect('/authors')
  removeForm(@Param('id', ParseIntPipe) id: number) {
    return this.authorsService.remove(id);
  }

  @Patch(':id')
  updateApi(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAuthorDto: UpdateAuthorDto,
  ) {
    return this.authorsService.update(id, updateAuthorDto);
  }

  @Delete(':id')
  removeApi(@Param('id', ParseIntPipe) id: number) {
    return this.authorsService.remove(id);
  }
}
