import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAuthorDto } from './dto/create-author.dto';
import { UpdateAuthorDto } from './dto/update-author.dto';

@Injectable()
export class AuthorsService {
  constructor(private readonly prisma: PrismaService) {}

  create(createAuthorDto: CreateAuthorDto) {
    return this.prisma.author.create({
      data: {
        name: createAuthorDto.name,
        bio: createAuthorDto.bio?.trim() || null,
      },
    });
  }

  findAll() {
    return this.prisma.author.findMany({
      include: { books: true },
      orderBy: { id: 'asc' },
    });
  }

  findOne(id: number) {
    return this.prisma.author.findUnique({
      where: { id },
      include: { books: true },
    });
  }

  update(id: number, updateAuthorDto: UpdateAuthorDto) {
    return this.prisma.author.update({
      where: { id },
      data: {
        name: updateAuthorDto.name,
        bio:
          updateAuthorDto.bio === undefined
            ? undefined
            : updateAuthorDto.bio.trim() || null,
      },
    });
  }

  remove(id: number) {
    return this.prisma.author.delete({ where: { id } });
  }
}
