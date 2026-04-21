import { Module } from '@nestjs/common';
import { AuthorsService } from './authors.service';
import { AuthorsController } from './authors.controller';
import { AuthorsApiController } from './authors-api.controller';
import { AuthorsResolver } from './graphql/authors.resolver';

@Module({
  controllers: [AuthorsController, AuthorsApiController],
  providers: [AuthorsService, AuthorsResolver],
})
export class AuthorsModule {}
