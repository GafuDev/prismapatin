/**
 * profile-lazy-render.test.ts
 *
 * Tests para Streaming Suspense y Skeletons de Perfil (Fase 3):
 * 1. skeletons streaming: verifica role="status", aria-busy="true", aria-label y min-height por breakpoint.
 * 2. async Server Components: ProfileBadges y ProfileActivity consultan Prisma con memberId y tenantId.
 * 3. estados vacíos de streaming: renderizan mensajes motivacionales ante ausencia de datos.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ProfileBadges, { BadgesSkeleton } from "../components/profile/ProfileBadges";
import ProfileActivity, { ActivitySkeleton } from "../components/profile/ProfileActivity";
import { prisma, type MemberBadge, type Badge, type PointLog } from "@repo/db";

type MemberBadgeWithBadge = MemberBadge & { badge: Badge };

// Mock del cliente Prisma para probar Server Components en aislamiento
vi.mock("@repo/db", () => ({
  prisma: {
    memberBadge: {
      findMany: vi.fn()
    },
    pointLog: {
      findMany: vi.fn()
    }
  }
}));

describe("Profile — Streaming Suspense & Server Components (Fase 3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. skeletons streaming — valida accesibilidad WCAG AA y min-height responsive", () => {
    const badgeSkeletonHtml = renderToStaticMarkup(React.createElement(BadgesSkeleton));
    const activitySkeletonHtml = renderToStaticMarkup(React.createElement(ActivitySkeleton));

    // Atributos de accesibilidad obligatorios
    expect(badgeSkeletonHtml).toContain('role="status"');
    expect(badgeSkeletonHtml).toContain('aria-busy="true"');
    expect(badgeSkeletonHtml).toContain('aria-label="Cargando insignias…"');

    expect(activitySkeletonHtml).toContain('role="status"');
    expect(activitySkeletonHtml).toContain('aria-busy="true"');
    expect(activitySkeletonHtml).toContain('aria-label="Cargando actividad…"');

    // Clases responsive de min-height para prevenir CLS
    expect(badgeSkeletonHtml).toMatch(/min-h-(55|\[220px\])/);
    expect(badgeSkeletonHtml).toMatch(/md:min-h-(65|\[260px\])/);
    expect(badgeSkeletonHtml).toContain("animate-pulse");

    expect(activitySkeletonHtml).toMatch(/min-h-(70|\[280px\])/);
    expect(activitySkeletonHtml).toMatch(/md:min-h-(80|\[320px\])/);
    expect(activitySkeletonHtml).toContain("animate-pulse");
  });

  it("2. async Server Components — consultan Prisma con memberId y tenantId y renderizan datos", async () => {
    // 2a. Mock de insignias
    const mockBadgeItem: MemberBadgeWithBadge = {
      id: "mb-1",
      memberId: "m-123",
      badgeId: "b-1",
      awardedAt: new Date("2026-10-15"),
      badge: {
        id: "b-1",
        tenantId: "tenant-patin-1",
        name: "Salchow Limpio",
        icon: "⛸️",
        description: "Salchow ejecutado con técnica perfecta",
        category: "SKILL",
        createdAt: new Date(),
        updatedAt: new Date()
      }
    };
    vi.mocked(prisma.memberBadge.findMany).mockResolvedValueOnce([mockBadgeItem]);

    const badgesElement = await ProfileBadges({
      memberId: "m-123",
      tenantId: "tenant-patin-1"
    });
    const badgesHtml = renderToStaticMarkup(badgesElement);

    expect(prisma.memberBadge.findMany).toHaveBeenCalledWith({
      where: {
        memberId: "m-123",
        member: { tenantId: "tenant-patin-1" }
      },
      include: { badge: true },
      orderBy: { awardedAt: "desc" }
    });
    expect(badgesHtml).toContain("Salchow Limpio");
    expect(badgesHtml).toContain("⛸️");

    // 2b. Mock de eventos de puntos
    const mockPointLogItem: PointLog = {
      id: "pl-1",
      memberId: "m-123",
      tenantId: "tenant-patin-1",
      points: 40,
      reason: "Constancia en entrenamientos de mañana",
      type: "manual",
      createdAt: new Date("2026-11-02"),
      createdById: "coach-1"
    };
    vi.mocked(prisma.pointLog.findMany).mockResolvedValueOnce([mockPointLogItem]);

    const activityElement = await ProfileActivity({
      memberId: "m-123",
      tenantId: "tenant-patin-1"
    });
    const activityHtml = renderToStaticMarkup(activityElement);

    expect(prisma.pointLog.findMany).toHaveBeenCalledWith({
      where: { memberId: "m-123", tenantId: "tenant-patin-1" },
      orderBy: { createdAt: "desc" },
      take: 10
    });
    expect(activityHtml).toContain("+40");
    expect(activityHtml).toContain("Constancia en entrenamientos de mañana");
  });

  it("3. estados vacíos de streaming — muestran mensajes motivacionales cuando no hay datos", async () => {
    vi.mocked(prisma.memberBadge.findMany).mockResolvedValueOnce([]);
    vi.mocked(prisma.pointLog.findMany).mockResolvedValueOnce([]);

    const emptyBadgesElement = await ProfileBadges({
      memberId: "m-empty",
      tenantId: "tenant-patin-1"
    });
    const emptyBadgesHtml = renderToStaticMarkup(emptyBadgesElement);
    expect(emptyBadgesHtml).toContain("¡Tus primeras insignias te esperan!");

    const emptyActivityElement = await ProfileActivity({
      memberId: "m-empty",
      tenantId: "tenant-patin-1"
    });
    const emptyActivityHtml = renderToStaticMarkup(emptyActivityElement);
    expect(emptyActivityHtml).toContain("Tu historia comienza pronto.");
  });
});
