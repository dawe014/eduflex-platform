import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
    max: 5,
    idleTimeoutMillis: 10_000, // drop idle connections before the server does
    connectionTimeoutMillis: 15_000, // allow time for a suspended DB to wake up
    keepAlive: true,
  });
  return new PrismaClient({ adapter });
}

export const db = globalForPrisma.prisma ?? createClient();
export const prisma = db;

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
