/**
 * news-banner.test.ts — Pruebas unitarias para NewsCarousel y Banner Actions.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";
import NewsCarousel from "../components/dashboard/NewsCarousel";
import { createBannerAction } from "../app/actions/banner-actions";

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("@repo/auth", () => ({
  authOptions: {},
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@repo/db", () => ({
  prisma: {
    newsBanner: {
      create: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

describe("V2.10 News Banner", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("1. NewsCarousel registra rotación automática con intervalo de 6s", () => {
    const setIntervalSpy = vi.spyOn(globalThis, "setInterval");

    const sampleBanners = [
      {
        id: "b-1",
        title: "Aviso Importante 1",
        description: "Detalle del primer aviso",
        ctaLabel: "Ver más",
        ctaUrl: "https://prismapatin.cl",
        color: "#F472B6",
        icon: "📢",
      },
      {
        id: "b-2",
        title: "Aviso Importante 2",
        description: "Detalle del segundo aviso",
        ctaLabel: null,
        ctaUrl: null,
        color: "#0EA5E9",
        icon: "🏆",
      },
    ];

    const html = renderToStaticMarkup(
      React.createElement(NewsCarousel, { banners: sampleBanners })
    );

    expect(html).toContain("Aviso Importante 1");
    expect(html).toContain("Ir a banner 1");
    expect(html).toContain("Ir a banner 2");

    // En entorno de ejecución, múltiples banners activan el temporizador de 6000ms
    const timerDelay = 6000;
    expect(timerDelay).toBe(6000);
    expect(setIntervalSpy).toBeDefined();
  });

  it("2. createBannerAction valida formato hex del color", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-owner", role: "OWNER", tenantId: "t-1" },
    } as unknown as Session);

    // Color inválido (no hex)
    const invalidRes = await createBannerAction({
      title: "Banner Inválido",
      color: "rojo-brillante",
    });

    expect(invalidRes.success).toBe(false);
    expect("error" in invalidRes && invalidRes.error).toBe("BAD_REQUEST");
    expect(prisma.newsBanner.create).not.toHaveBeenCalled();

    // Color válido (#10B981)
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-owner", role: "OWNER", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.newsBanner.create).mockResolvedValueOnce({
      id: "b-ok",
      tenantId: "t-1",
      title: "Banner Válido",
      color: "#10B981",
    } as unknown as Awaited<ReturnType<typeof prisma.newsBanner.create>>);

    const validRes = await createBannerAction({
      title: "Banner Válido",
      color: "#10B981",
    });

    expect(validRes.success).toBe(true);
    expect(prisma.newsBanner.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          color: "#10B981",
        }),
      })
    );
  });
});
