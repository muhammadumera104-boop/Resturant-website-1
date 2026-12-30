import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const store = globalThis as unknown as { prisma?: PrismaClient };

// Kept on globalThis so hot reload does not open a new pool on every edit.
export const db =
  store.prisma ??
  new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, max: 5 }) });

if (process.env.NODE_ENV !== "production") store.prisma = db;
