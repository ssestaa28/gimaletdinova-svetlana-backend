import { Injectable } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

function normalizeConnectionString(connectionString: string): string {
  const hasSslRequire = /sslmode=require/i.test(connectionString);
  const hasLibpqCompat = /(?:\?|&)uselibpqcompat=true(?:&|$)/i.test(
    connectionString,
  );

  if (hasSslRequire && !hasLibpqCompat) {
    return `${connectionString}${connectionString.includes('?') ? '&' : '?'}uselibpqcompat=true`;
  }

  return connectionString;
}

@Injectable()
export class PrismaService extends PrismaClient {
  constructor() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error('DATABASE_URL is not set');
    }

    const adapter = new PrismaPg({
      connectionString: normalizeConnectionString(databaseUrl),
    });

    super({ adapter });
  }
}
