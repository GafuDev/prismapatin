import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

// Namespace para compatibilidad TS moderna
import * as PrismaTypes from "@prisma/client";

// EXPORTS TIPADOS
export type {
  Skill,
  Progress,
  Badge,
  MemberBadge,
  Member,
  User,
} from "@prisma/client";

export { PrismaTypes };

// Para uso de enums, etc.
export * from "@prisma/client";

type PrismaGlobal = typeof globalThis & {
  prismaClient?: PrismaClient;
};

const prismaGlobal = globalThis as PrismaGlobal;

function validateDatabaseUrl(): string {
  const value = process.env.DATABASE_URL;
  if (!value || !/^postgres(ql)?:\/\//.test(value)) {
    throw new Error("DATABASE_URL is invalid");
  }
  return value;
}

function createPrismaClient(): PrismaClient {
  const connectionString = validateDatabaseUrl();
  const pool = new pg.Pool({ connectionString });
  const adapter = new PrismaPg(pool);

  return new PrismaClient({
    adapter,
    log: ["error", "warn"],
  });
}

export function getPrismaClient(): PrismaClient {
  if (!prismaGlobal.prismaClient) {
    prismaGlobal.prismaClient = createPrismaClient();
  }
  return prismaGlobal.prismaClient;
}

// Evitar multiples instancias
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, property, receiver) {
    return Reflect.get(getPrismaClient(), property, receiver);
  },
});