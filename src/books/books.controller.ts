import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  MessageEvent,
  ParseIntPipe,
  Sse,
  Param,
  Patch,
  Post,
  ParseFilePipeBuilder,
  Redirect,
  Render,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { PublicAccess } from '../auth/public-access.decorator';
import { Roles } from '../auth/roles.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { Observable } from 'rxjs';

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @PublicAccess()
  @Sse('events')
  sseEvents(): Observable<MessageEvent> {
    return this.booksService.streamEvents();
  }

  @PublicAccess()
  @Get()
  @Render('books/index')
  async findAll() {
    const books = await this.booksService.findAll();
    return {
      title: 'Books',
      books,
      year: new Date().getFullYear(),
    };
  }

  @Get('add')
  @Roles('admin')
  @Render('books/add')
  async addForm() {
    const [authors, genres] = await this.booksService.getFormData();
    return {
      title: 'Add Book',
      authors,
      genres,
      hasAuthors: authors.length > 0,
      hasGenres: genres.length > 0,
      year: new Date().getFullYear(),
    };
  }

  @PublicAccess()
  @Get(':id')
  @Render('books/show')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const book = await this.booksService.findOneOrThrow(id);
    return {
      title: `Book #${book.id}`,
      book,
      year: new Date().getFullYear(),
    };
  }

  @Get(':id/edit')
  @Roles('admin')
  @Render('books/edit')
  async editForm(@Param('id', ParseIntPipe) id: number) {
    const formData = await this.booksService.getEditFormDataOrThrow(id);

    return {
      title: `Edit Book #${formData.book.id}`,
      book: formData.book,
      authors: formData.authors,
      genres: formData.genres,
      year: new Date().getFullYear(),
    };
  }

  @Post()
  @Roles('admin')
  @Redirect('/books')
  async create(@Body() createBookDto: CreateBookDto) {
    const created = await this.booksService.create(createBookDto);

    return { url: `/books/${created.id}` };
  }

  @Post(':id/edit')
  @Roles('admin')
  @Redirect('/books')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBookDto: UpdateBookDto,
  ) {
    await this.booksService.update(id, updateBookDto);

    return { url: `/books/${id}` };
  }

  @Post(':id/delete')
  @Roles('admin')
  @Redirect('/books')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.remove(id);
  }

  @Post(':id/cover')
  @Roles('admin')
  @UseInterceptors(FileInterceptor('file'))
  @Redirect('/books')
  async uploadCover(
    @Param('id', ParseIntPipe) id: number,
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
    await this.booksService.uploadCover(id, file);
    return { url: `/books/${id}` };
  }

  @Patch(':id')
  updateApi(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBookDto: UpdateBookDto,
  ) {
    return this.booksService.update(id, updateBookDto);
  }

  @Delete(':id')
  removeApi(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.remove(id);
  }
}


