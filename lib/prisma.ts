// lib/prisma.ts   (recommended location)
import { PrismaClient } from '../app/generated/prisma/client'; // ← keep your path
import { PrismaPg } from '@prisma/adapter-pg';

// Optional: load .env early (useful in some setups)
import 'dotenv/config';

// Singleton pattern + type safety
const globalForPrisma = global as unknown as {
  prisma: PrismaClient | undefined;
};

let prisma: PrismaClient;

if (process.env.NODE_ENV === 'production') {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
  });

  prisma = new PrismaClient({ adapter });
} else {
  if (!globalForPrisma.prisma) {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL!,
    });

    globalForPrisma.prisma = new PrismaClient({ adapter });
  }

  prisma = globalForPrisma.prisma;
}

export default prisma;