import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure .env is always loaded regardless of execution working directory
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.__prismaClient ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__prismaClient = prisma;
}

let dbConnected = false;

export const connectDB = async () => {
  try {
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    dbConnected = true;
    console.log('[PostgreSQL] Connected successfully via Prisma ORM.');
    return true;
  } catch (error) {
    dbConnected = false;
    console.error('[PostgreSQL] Connection failed:', error.message);
    return false;
  }
};

export const disconnectDB = async () => {
  try {
    await prisma.$disconnect();
    dbConnected = false;
  } catch (error) {
    console.warn('[PostgreSQL] Disconnect warning:', error.message);
  }
};

export const isDBConnected = () => {
  return dbConnected;
};

export default prisma;
