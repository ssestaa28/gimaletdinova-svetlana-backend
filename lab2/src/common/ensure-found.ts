import { NotFoundException } from '@nestjs/common';

export function ensureFound<T>(value: T | null, entityName: string): T {
  if (!value) {
    throw new NotFoundException(`${entityName} not found`);
  }

  return value;
}
