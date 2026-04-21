import { Module } from '@nestjs/common';
import { BooksService } from './books.service';
import { BooksController } from './books.controller';
import { BooksApiController } from './books-api.controller';
import { BooksResolver } from './graphql/books.resolver';

@Module({
  controllers: [BooksController, BooksApiController],
  providers: [BooksService, BooksResolver],
})
export class BooksModule {}
