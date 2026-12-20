/**
 * permissions.ts — Control de acceso basado en roles (RBAC) para Prisma Patín.
 *
 * Define la matriz de permisos por rol, funciones de validación (can)
 * y protección de Server Components (requireRole).
 */
import { redirect } from "next/navigation";
import type { Role } from "@repo/types";
import type { Session } from "next-auth";

export type Permission =
  | "viewDashboardSummary"
  | "viewProfile"
  | "viewMembers"
  | "createMember"
  | "deleteMember"
  | "awardPoints"
  | "viewMissions"
  | "manageMissions"
  | "viewSeasons"
  | "manageSeasons"
  | "manageBlog"
  | "manageSettings"
  | "moderateFeed"
  | "viewRanking"
  | "reactFeed"
  | "viewLinks"
  | "manageLinks"
  | "viewGroups"
  | "manageGroups"
  | "viewAttendance"
  | "manageAttendance"
  | "viewClubAttendance"
  | "viewTraining"
  | "viewTrainingLinks"
  | "viewTrainingMissions"
  | "viewTrainingReview"
  | "viewTrainingTemplates";

// Matriz exhaustiva de permisos por rol del sistema
export const PERMISSIONS: Record<Role, readonly Permission[]> = {
  OWNER: [
    "viewDashboardSummary",
    "viewProfile",
    "viewMembers",
    "createMember",
    "deleteMember",
    "awardPoints",
    "viewMissions",
    "manageMissions",
    "viewSeasons",
    "manageSeasons",
    "manageBlog",
    "manageSettings",
    "moderateFeed",
    "viewRanking",
    "reactFeed",
    "viewLinks",
    "manageLinks",
    "viewGroups",
    "manageGroups",
    "viewAttendance",
    "manageAttendance",
    "viewClubAttendance",
    "viewTraining",
    "viewTrainingLinks",
    "viewTrainingMissions",
    "viewTrainingReview",
    "viewTrainingTemplates",
  ],
  ADMIN: [
    "viewDashboardSummary",
    "viewProfile",
    "viewMembers",
    "createMember",
    "deleteMember",
    "awardPoints",
    "viewMissions",
    "manageMissions",
    "viewSeasons",
    "manageSeasons",
    "manageBlog",
    "manageSettings",
    "moderateFeed",
    "viewRanking",
    "reactFeed",
    "viewLinks",
    "manageLinks",
    "viewGroups",
    "manageGroups",
    "viewAttendance",
    "manageAttendance",
    "viewClubAttendance",
    "viewTraining",
    "viewTrainingLinks",
    "viewTrainingMissions",
    "viewTrainingReview",
    "viewTrainingTemplates",
  ],
  COACH: [
    "viewDashboardSummary",
    "viewProfile",
    "viewMembers",
    "createMember",
    "awardPoints",
    "viewMissions",
    "manageMissions",
    "viewSeasons",
    "moderateFeed",
    "viewRanking",
    "reactFeed",
    "viewLinks",
    "manageLinks",
    "viewGroups",
    "manageGroups",
    "viewAttendance",
    "manageAttendance",
    "viewClubAttendance",
    "viewTraining",
    "viewTrainingLinks",
    "viewTrainingMissions",
    "viewTrainingReview",
    "viewTrainingTemplates",
  ],
  MEMBER: [
    "viewProfile",
    "viewMissions",
    "viewSeasons",
    "viewRanking",
    "reactFeed",
    "viewLinks",
    "viewTraining",
    "viewTrainingLinks",
    "viewTrainingMissions",
  ],
} as const;

export interface NavItemConfig {
  name: string;
  href: string;
  permission: Permission;
}

export const NAV_ITEMS: readonly NavItemConfig[] = [
  { name: "Resumen", href: "/dashboard", permission: "viewDashboardSummary" },
  { name: "Mi Perfil", href: "/dashboard/profile", permission: "viewProfile" },
  { name: "Miembros", href: "/dashboard/members", permission: "viewMembers" },
  { name: "Misiones", href: "/dashboard/missions", permission: "viewMissions" },
  { name: "Ranking", href: "/dashboard/ranking", permission: "viewRanking" },
  { name: "Feed", href: "/dashboard/feed", permission: "reactFeed" },
  { name: "Temporadas", href: "/dashboard/seasons", permission: "viewSeasons" },
  { name: "Entrenamientos", href: "/dashboard/training/links", permission: "viewTraining" },
  { name: "Asistencia", href: "/dashboard/attendance", permission: "viewClubAttendance" },
  { name: "Blog", href: "/dashboard/blog", permission: "manageBlog" },
  { name: "Configuración", href: "/dashboard/settings", permission: "manageSettings" },
] as const;

// Evalúa si un rol posee el permiso especificado
export function can(role: Role | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  const list = PERMISSIONS[role];
  return list ? list.includes(permission) : false;
}

// Asegura que la sesión cuente con uno de los roles autorizados o redirige
export function requireRole(
  session: Session | null | undefined,
  allowed: Role[],
  redirectTo = "/dashboard/profile"
): void {
  if (!session?.user) {
    redirect("/auth/login");
    return;
  }
  if (!allowed.includes(session.user.role)) {
    redirect(redirectTo);
    return;
  }
}

// Retorna los elementos de navegación permitidos para un rol
export function getAllowedNavItems(role: Role | undefined | null): NavItemConfig[] {
  if (!role) return [];
  return NAV_ITEMS.filter((item) => can(role, item.permission));
}

// Verifica si la sesión pertenece a un Super Administrador de la plataforma
export function isSuperAdmin(session: Session | null | undefined): boolean {
  return session?.user?.isSuperAdmin === true;
}

// Asegura que la sesión pertenezca a un Super Administrador o redirige
export function requireSuperAdmin(session: Session | null | undefined): void {
  if (!session?.user) {
    redirect("/auth/login");
    return;
  }
  if (!isSuperAdmin(session)) {
    redirect("/dashboard");
    return;
  }
}

export const SETTINGS_ACCESS = {
  account: ["OWNER", "ADMIN", "COACH", "MEMBER"] as const,
  profile: ["OWNER", "ADMIN"] as const,
  security: ["OWNER", "ADMIN", "COACH", "MEMBER"] as const,
  subscription: ["OWNER", "ADMIN"] as const,
  banners: ["OWNER", "ADMIN"] as const,
  groups: ["OWNER", "ADMIN", "COACH"] as const,
} satisfies Record<string, readonly string[]>;

export function canAccessSettings(
  role: string | null | undefined,
  section: keyof typeof SETTINGS_ACCESS
): boolean {
  if (!role) return false;
  return (SETTINGS_ACCESS[section] as readonly string[]).includes(role);
}
