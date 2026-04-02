import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGenreDto } from './dto/create-genre.dto';
import { UpdateGenreDto } from './dto/update-genre.dto';

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  create(createGenreDto: CreateGenreDto) {
    return this.prisma.genre.create({
      data: { name: createGenreDto.name },
    });
  }

  findAll() {
    return this.prisma.genre.findMany({
      include: { books: true },
      orderBy: { id: 'asc' },
    });
  }

  findOne(id: number) {
    return this.prisma.genre.findUnique({
      where: { id },
      include: { books: true },
    });
  }

  update(id: number, updateGenreDto: UpdateGenreDto) {
    return this.prisma.genre.update({
      where: { id },
      data: { name: updateGenreDto.name },
    });
  }

  remove(id: number) {
    return this.prisma.genre.delete({ where: { id } });
  }
}
