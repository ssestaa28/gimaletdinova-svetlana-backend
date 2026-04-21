import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';

export function throwPrismaHttpException(error: unknown, entityName: string): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2025') {
      throw new NotFoundException(`${entityName} not found`);
    }

    if (error.code === 'P2002') {
      throw new ConflictException(`${entityName} already exists`);
    }

    if (error.code === 'P2003') {
      throw new BadRequestException(`Invalid relation for ${entityName}`);
    }
  }

  throw error;
}
