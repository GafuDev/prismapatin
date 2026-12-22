import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { revalidatePath } from "next/cache";
import {
  REVALIDATED_ROUTE_PATTERNS,
  revalidateTrainingExercises,
  revalidateTrainingMissions,
  revalidateTrainingTemplates,
  revalidateTrainingLinks,
  revalidateGroups,
  revalidateAttendance,
  revalidateMembers,
  revalidateSeasons,
  revalidateBanners,
  revalidateBlog,
  revalidateAvatar,
  revalidateSuperAdmin,
} from "../lib/revalidate";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

const APP_DIR = path.resolve(__dirname, "../app");

function resolvePageFileForRoute(routePattern: string): string | null {
  const clean = routePattern.replace(/^\//, "");
  const direct = path.join(APP_DIR, clean, "page.tsx");
  if (fs.existsSync(direct)) return direct;
  const publicGroup = path.join(APP_DIR, "(public)", clean, "page.tsx");
  if (fs.existsSync(publicGroup)) return publicGroup;
  return null;
}

describe("AUD-005 — Centralización de revalidación de rutas reales (lib/revalidate.ts)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. todas las rutas en REVALIDATED_ROUTE_PATTERNS existen en apps/web/app y ninguna es un stub de redirect puro", () => {
    const forbiddenRedirectStubs = new Set([
      "/dashboard/exercises",
      "/dashboard/links",
      "/dashboard/missions/manage",
      "/dashboard/training",
      "/dashboard/settings",
    ]);

    for (const route of REVALIDATED_ROUTE_PATTERNS) {
      expect(forbiddenRedirectStubs.has(route)).toBe(false);
      const pageFile = resolvePageFileForRoute(route);
      expect(pageFile, `Ruta inexistente en apps/web/app: ${route}`).not.toBeNull();

      const src = fs.readFileSync(pageFile!, "utf8");
      const isPureRedirect =
        !src.includes("<") && /\bredirect\(/.test(src);
      expect(isPureRedirect, `Ruta es solo redirect stub: ${route}`).toBe(false);
    }
  });

  it("2. cada helper de dominio revalida las rutas reales correspondientes sin rutas heredadas", () => {
    revalidateTrainingExercises();
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/training/exercises");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/training/templates");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/training/missions/[id]", "page");
    expect(revalidatePath).not.toHaveBeenCalledWith("/dashboard/exercises");
    expect(revalidatePath).not.toHaveBeenCalledWith("/dashboard/training");

    vi.clearAllMocks();
    revalidateTrainingMissions("m-123");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/missions");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/training/missions");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/training/missions/m-123");
    expect(revalidatePath).not.toHaveBeenCalledWith("/dashboard/missions/manage");

    vi.clearAllMocks();
    revalidateTrainingTemplates();
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/training/templates");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/training/missions");

    vi.clearAllMocks();
    revalidateTrainingLinks();
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/training/links");
    expect(revalidatePath).not.toHaveBeenCalledWith("/dashboard/links");

    vi.clearAllMocks();
    revalidateGroups();
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/settings/groups");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/training/links");

    vi.clearAllMocks();
    revalidateAttendance();
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/attendance");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/training/links");

    vi.clearAllMocks();
    revalidateMembers("mem-9");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/members");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/members/mem-9");

    vi.clearAllMocks();
    revalidateSeasons();
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/seasons");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/seasons/manage");

    vi.clearAllMocks();
    revalidateBanners();
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/settings/banners");

    vi.clearAllMocks();
    revalidateBlog("mi-post");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/blog");
    expect(revalidatePath).toHaveBeenCalledWith("/blog");
    expect(revalidatePath).toHaveBeenCalledWith("/blog/mi-post");

    vi.clearAllMocks();
    revalidateAvatar();
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard", "layout");

    vi.clearAllMocks();
    revalidateSuperAdmin("t-1");
    expect(revalidatePath).toHaveBeenCalledWith("/super-admin");
    expect(revalidatePath).toHaveBeenCalledWith("/super-admin/tenants/t-1");
  });
});
