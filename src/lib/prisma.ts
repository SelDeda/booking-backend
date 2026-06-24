import { PrismaClient } from '@prisma/client';

// Singleton PrismaClient — один экземпляр на всё приложение.
export const prisma = new PrismaClient();
