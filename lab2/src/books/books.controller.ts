import {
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
  Redirect,
  Render,
} from '@nestjs/common';
import { ensureFound } from '../common/ensure-found';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { Observable } from 'rxjs';

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Sse('events')
  sseEvents(): Observable<MessageEvent> {
    return this.booksService.streamEvents();
  }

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

  @Get(':id')
  @Render('books/show')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const book = ensureFound(await this.booksService.findOne(id), 'Book');
    return {
      title: `Book #${book.id}`,
      book,
      year: new Date().getFullYear(),
    };
  }

  @Get(':id/edit')
  @Render('books/edit')
  async editForm(@Param('id', ParseIntPipe) id: number) {
    const formData = ensureFound(
      await this.booksService.getEditFormData(id),
      'Book',
    );

    return {
      title: `Edit Book #${formData.book.id}`,
      book: formData.book,
      authors: formData.authors,
      genres: formData.genres,
      year: new Date().getFullYear(),
    };
  }

  @Post()
  @Redirect('/books')
  async create(@Body() createBookDto: CreateBookDto) {
    const created = await this.booksService.create(createBookDto);

    return { url: `/books/${created.id}` };
  }

  @Post(':id/edit')
  @Redirect('/books')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBookDto: UpdateBookDto,
  ) {
    await this.booksService.update(id, updateBookDto);

    return { url: `/books/${id}` };
  }

  @Post(':id/delete')
  @Redirect('/books')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.remove(id);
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
