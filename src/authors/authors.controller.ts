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
import { CreateAuthorDto } from './dto/create-author.dto';
import { AuthorsService } from './authors.service';
import { UpdateAuthorDto } from './dto/update-author.dto';

@Controller('authors')
export class AuthorsController {
  constructor(private readonly authorsService: AuthorsService) {}

  @PublicAccess()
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
  @Roles('admin')
  @Render('authors/add')
  addForm() {
    return {
      title: 'Add Author',
      year: new Date().getFullYear(),
    };
  }

  @Get(':id/edit')
  @Roles('admin')
  @Render('authors/edit')
  async editForm(@Param('id', ParseIntPipe) id: number) {
    const author = await this.authorsService.findOneOrThrow(id);

    return {
      title: `Edit Author #${author.id}`,
      author,
      year: new Date().getFullYear(),
    };
  }

  @PublicAccess()
  @Get(':id')
  @Render('authors/show')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const author = await this.authorsService.findOneOrThrow(id);
    return {
      title: `Author #${author.id}`,
      author,
      year: new Date().getFullYear(),
    };
  }

  @Post()
  @Roles('admin')
  @Redirect('/authors')
  async create(@Body() createAuthorDto: CreateAuthorDto) {
    const created = await this.authorsService.create(createAuthorDto);
    return { url: `/authors/${created.id}` };
  }

  @Post(':id/edit')
  @Roles('admin')
  @Redirect('/authors')
  async updateForm(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAuthorDto: UpdateAuthorDto,
  ) {
    await this.authorsService.update(id, updateAuthorDto);
    return { url: `/authors/${id}` };
  }

  @Post(':id/delete')
  @Roles('admin')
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


