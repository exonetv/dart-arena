import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3Adapter } from '@prisma/adapter-better-sqlite3';
import Database from 'better-sqlite3';
import path from 'path';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const databaseUrl = process.env.DATABASE_URL || 'file:./dev.db';
const dbPath = databaseUrl.replace('file:', '');
const absoluteDbPath = path.resolve(process.cwd(), dbPath);

const db = new Database(absoluteDbPath);
const adapter = new PrismaBetterSqlite3Adapter(db);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
