import { Module } from '@nestjs/common';
import { GenresService } from './genres.service';
import { GenresController } from './genres.controller';
import { GenresApiController } from './genres-api.controller';
import { GenresResolver } from './graphql/genres.resolver';

@Module({
  controllers: [GenresController, GenresApiController],
  providers: [GenresService, GenresResolver],
})
export class GenresModule {}
