import type { Role } from "@repo/types";
import type { DefaultSession } from "next-auth";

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
    role: Role;
    tenantId: string;
    isSuperAdmin?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: Role;
    tenantId?: string;
    isSuperAdmin?: boolean;
  }
}
