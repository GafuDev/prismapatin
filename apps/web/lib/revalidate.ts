/**
 * apps/web/lib/revalidate.ts
 *
 * Módulo centralizado de revalidación de rutas reales de Next.js App Router (AUD-005).
 *
 * REGLA DE ARQUITECTURA:
 * - Ningún archivo en `app/actions/*.ts` debe invocar `revalidatePath` directamente con strings sueltos.
 * - Solo se incluyen rutas reales con `page.tsx` propio (nunca stubs de redirect como
 *   `/dashboard/exercises`, `/dashboard/links`, `/dashboard/missions/manage`, `/dashboard/training` o `/dashboard/settings`).
 * - Solo se usa `type: "layout"` cuando el layout del segmento renderiza datos mutados (`userAvatar`, `userName`, `tenant`).
 */
import { revalidatePath } from "next/cache";

/**
 * Catálogo verificable de rutas reales revalidadas (usado por tests y `scripts/check-revalidate.mjs`).
 */
export const REVALIDATED_ROUTE_PATTERNS = [
  "/blog",
  "/blog/[slug]",
  "/dashboard",
  "/dashboard/attendance",
  "/dashboard/blog",
  "/dashboard/blog/[id]",
  "/dashboard/feed",
  "/dashboard/members",
  "/dashboard/members/[id]",
  "/dashboard/missions",
  "/dashboard/profile",
  "/dashboard/progress",
  "/dashboard/ranking",
  "/dashboard/seasons",
  "/dashboard/seasons/manage",
  "/dashboard/settings/account",
  "/dashboard/settings/banners",
  "/dashboard/settings/groups",
  "/dashboard/settings/profile",
  "/dashboard/training/exercises",
  "/dashboard/training/links",
  "/dashboard/training/missions",
  "/dashboard/training/missions/new",
  "/dashboard/training/missions/[id]",
  "/dashboard/training/review",
  "/dashboard/training/templates",
  "/super-admin",
  "/super-admin/metrics",
  "/super-admin/tenants/[id]",
] as const;

export function revalidateTrainingExercises(): void {
  revalidatePath("/dashboard/training/exercises");
  revalidatePath("/dashboard/training/templates");
  revalidatePath("/dashboard/training/missions/new");
  revalidatePath("/dashboard/training/missions/[id]", "page");
}

export function revalidateTrainingMissions(missionId?: string): void {
  revalidatePath("/dashboard/missions");
  revalidatePath("/dashboard/training/missions");
  if (missionId) {
    revalidatePath(`/dashboard/training/missions/${missionId}`);
  } else {
    revalidatePath("/dashboard/training/missions/[id]", "page");
  }
}

export function revalidateTrainingTemplates(): void {
  revalidatePath("/dashboard/training/templates");
  revalidatePath("/dashboard/training/missions");
}

export function revalidateMissionProgress(): void {
  revalidatePath("/dashboard/missions");
  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard/ranking");
  revalidatePath("/dashboard/feed");
  revalidatePath("/dashboard");
}

export function revalidateMissionReview(): void {
  revalidatePath("/dashboard/training/review");
  revalidatePath("/dashboard/missions");
  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard/ranking");
  revalidatePath("/dashboard/feed");
}

export function revalidateTrainingLinks(): void {
  revalidatePath("/dashboard/training/links");
  revalidatePath("/dashboard/attendance");
}

export function revalidateGroups(): void {
  revalidatePath("/dashboard/settings/groups");
  revalidatePath("/dashboard/training/links");
}

export function revalidateAttendance(): void {
  revalidatePath("/dashboard/attendance");
  revalidatePath("/dashboard/training/links");
  revalidatePath("/dashboard/profile");
}

export function revalidateMembers(memberId?: string): void {
  revalidatePath("/dashboard/members");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/ranking");
  revalidatePath("/dashboard/profile");
  if (memberId) {
    revalidatePath(`/dashboard/members/${memberId}`);
  }
}

export function revalidateAccount(): void {
  revalidatePath("/dashboard/settings/account");
  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard", "layout");
}

export function revalidateAvatar(): void {
  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard/feed");
  revalidatePath("/dashboard/ranking");
  revalidatePath("/dashboard/members");
  revalidatePath("/dashboard", "layout");
}

export function revalidateBanners(): void {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings/banners");
}

export function revalidateBlog(slug?: string): void {
  revalidatePath("/dashboard/blog");
  revalidatePath("/blog");
  if (slug) {
    revalidatePath(`/blog/${slug}`);
  }
}

export function revalidateClubProfile(): void {
  revalidatePath("/dashboard/settings/profile");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard", "layout");
}

export function revalidateFeed(): void {
  revalidatePath("/dashboard/feed");
}

export function revalidateSeasons(): void {
  revalidatePath("/dashboard/seasons");
  revalidatePath("/dashboard/seasons/manage");
}

export function revalidateProgress(): void {
  revalidatePath("/dashboard/progress");
  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard/ranking");
}

export function revalidateGamification(): void {
  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard/members");
  revalidatePath("/dashboard/progress");
  revalidatePath("/dashboard/feed");
  revalidatePath("/dashboard/ranking");
  revalidatePath("/dashboard");
}

export function revalidateSuperAdmin(tenantId?: string): void {
  revalidatePath("/super-admin");
  revalidatePath("/super-admin/metrics");
  revalidatePath("/dashboard", "layout");
  if (tenantId) {
    revalidatePath(`/super-admin/tenants/${tenantId}`);
  }
}

/**
 * Marcador explícito para mutaciones one-shot que no deben disparar re-render RSC
 * (ej. limpiar flag `pendingCelebration` tras reproducir confetti en cliente).
 */
export function noRevalidateNeeded(_reason: string): void {
  // intencionalmente vacío
}
