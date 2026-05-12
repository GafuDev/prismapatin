export const roles = ["OWNER", "ADMIN", "COACH", "MEMBER"] as const;

export type Role = (typeof roles)[number];

export type ApiError = {
  error: string;
};

export type HealthResponse = {
  database: "ok";
  status: "ok";
};

export type PostSummary = {
  authorId: string;
  content: string;
  id: string;
  published: boolean;
  tenantId: string;
  title: string;
};

export type SessionClaims = {
  role: Role;
  tenantId: string;
  userId: string;
};
