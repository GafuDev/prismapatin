/**
 * v28h-fixes.test.ts — Pruebas unitarias para V2.8H (Footer fade-in y rounded-t-3xl).
 */
import { describe, it, expect, vi } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DashboardFooter from "../components/dashboard/DashboardFooter";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) =>
    React.createElement("a", { href }, children),
}));

describe("V2.8H Visual Fixes", () => {
  it("1. DashboardFooter renderiza con rounded-t-3xl y fade-in superior", () => {
    const html = renderToStaticMarkup(
      React.createElement(DashboardFooter, {
        tenantName: "Club Prisma",
        city: "Santiago",
        country: "CL",
      })
    );

    expect(html).toContain("rounded-t-3xl");
    expect(html).toContain("linear-gradient(to bottom, rgba(248,250,252,0.35) 0%, transparent 100%)");
  });
});
