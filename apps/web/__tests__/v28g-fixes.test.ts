/**
 * v28g-fixes.test.ts — Pruebas unitarias para V2.8G (Footer con logo y Llama animada).
 */
import { describe, it, expect, vi } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DashboardFooter from "../components/dashboard/DashboardFooter";
import { StreakFire } from "../components/profile/ProfileStreakCard";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) =>
    React.createElement("a", { href }, children),
}));

vi.mock("framer-motion", () => ({
  motion: {
    span: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
      React.createElement("span", props, children),
  },
}));

describe("V2.8G Fixes Visuales", () => {
  it("1. StreakFire renderiza elemento con aria-label de racha de días", () => {
    const html = renderToStaticMarkup(React.createElement(StreakFire, { days: 10 }));
    expect(html).toContain("aria-label=\"Racha de 10 días\"");
    expect(html).toContain("🔥");
  });

  it("2. DashboardFooter renderiza <img> si logoUrl existe", () => {
    const html = renderToStaticMarkup(
      React.createElement(DashboardFooter, {
        tenantName: "Club Prisma",
        logoUrl: "https://example.com/logo.png",
      })
    );
    expect(html).toContain("<img");
    expect(html).toContain("https://example.com/logo.png");
    expect(html).toContain("Logo de Club Prisma");
  });
});
