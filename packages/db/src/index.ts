import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

export * from "@prisma/client";

type PrismaGlobal = typeof globalThis & { prismaClient?: PrismaClient };

const prismaGlobal = globalThis as PrismaGlobal;

function validateDatabaseUrl(): string {
  try {
    const value = process.env.DATABASE_URL;
    if (!value || !/^postgres(ql)?:\/\//.test(value)) throw new Error("DATABASE_URL is invalid");
    return value;
  } catch (error) {
    throw new Error(`Database configuration failed: ${(error as Error).message}`);
  }
}

function createPrismaClient(): PrismaClient {
  try {
    const connectionString = validateDatabaseUrl();
    const pool = new pg.Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    
    // Se centraliza el cliente para proteger el pool en hot reload y serverless.
    return new PrismaClient({ 
      adapter,
      log: ["error", "warn"] 
    });
  } catch (error) {
    throw new Error(`Prisma initialization failed: ${(error as Error).message}`);
  }
}

export function getPrismaClient(): PrismaClient {
  try {
    prismaGlobal.prismaClient ??= createPrismaClient();
    return prismaGlobal.prismaClient;
  } catch (error) {
    throw new Error(`Database client unavailable: ${(error as Error).message}`);
  }
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, property, receiver) {
    try {
      return Reflect.get(getPrismaClient(), property, receiver);
    } catch (error) {
      throw new Error(`Database proxy failed: ${(error as Error).message}`);
    }
  }
});
