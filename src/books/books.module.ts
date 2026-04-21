import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { BooksService } from './books.service';
import { BooksController } from './books.controller';
import { BooksApiController } from './books-api.controller';
import { BooksResolver } from './graphql/books.resolver';
import { ObjectStorageModule } from '../object-storage/object-storage.module';

@Module({
  imports: [
    CacheModule.register({
      ttl: 5000,
      max: 256,
    }),
    ObjectStorageModule,
  ],
  controllers: [BooksController, BooksApiController],
  providers: [BooksService, BooksResolver],
})
export class BooksModule {}
