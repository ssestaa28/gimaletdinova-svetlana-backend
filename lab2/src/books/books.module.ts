import { Module } from '@nestjs/common';
import { BooksService } from './books.service';
import { BooksController } from './books.controller';
import { BooksApiController } from './books-api.controller';

@Module({
  controllers: [BooksController, BooksApiController],
  providers: [BooksService],
})
export class BooksModule {}
