import type { DefaultSession } from "next-auth";
import type { Role } from "@repo/types";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      role: Role;
      tenantId: string;
      isSuperAdmin?: boolean;
    };
  }

  interface User {
    id: string;
    role: Role;
    tenantId: string;
    isSuperAdmin?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: Role;
    tenantId?: string;
    isSuperAdmin?: boolean;
  }
}
