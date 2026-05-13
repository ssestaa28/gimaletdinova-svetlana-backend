import { Module } from '@nestjs/common';
import { GenresService } from './genres.service';
import { GenresController } from './genres.controller';
import { GenresApiController } from './genres-api.controller';

@Module({
  controllers: [GenresController, GenresApiController],
  providers: [GenresService],
})
export class GenresModule {}
