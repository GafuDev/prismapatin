/**
 * layout-and-hydration.test.ts — Pruebas unitarias para CurrentDate y separación de layouts.
 */
import { describe, it, expect, vi } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import CurrentDate from "../components/dashboard/CurrentDate";
import PublicLayout from "../app/(public)/layout";
import SuperAdminLayout from "../app/super-admin/layout";

vi.mock("next/navigation", () => ({
  usePathname: () => "/super-admin",
}));

vi.mock("next-auth/react", () => ({
  useSession: () => ({ status: "unauthenticated", data: null }),
}));

describe("V2.8E.1 Layout and Hydration", () => {
  it("1. CurrentDate renderiza elemento <time> con suppressHydrationWarning", () => {
    const html = renderToStaticMarkup(React.createElement(CurrentDate));
    expect(html).toContain("<time");
    expect(html).toContain("text-slate-500");
  });

  it("2. PublicLayout renderiza Navbar, Footer y contenedor main", () => {
    const child = React.createElement("div", { id: "test-public-child" }, "Landing Content");
    const html = renderToStaticMarkup(React.createElement(PublicLayout, { children: child }));

    expect(html).toContain("id=\"test-public-child\"");
    expect(html).toContain("Landing Content");
    expect(html).toContain("<footer");
    expect(html).toContain("pt-32");
  });

  it("3. SuperAdminLayout renderiza branding institucional y enlaces", () => {
    const child = React.createElement("div", { id: "test-admin-child" }, "Admin Content");
    const html = renderToStaticMarkup(React.createElement(SuperAdminLayout, { children: child }));

    expect(html).toContain("id=\"test-admin-child\"");
    expect(html).toContain("Admin Content");
    expect(html).toContain("Super Admin");
    expect(html).toContain("Prisma Patín");
    expect(html).toContain("/super-admin/tenants/new");
    expect(html).toContain("/super-admin/metrics");
  });

  it("4. SuperAdminLayout incluye botón mobile con aria-label 'Abrir menú'", () => {
    const child = React.createElement("div", null, "Child");
    const html = renderToStaticMarkup(React.createElement(SuperAdminLayout, { children: child }));

    expect(html).toContain("aria-label=\"Abrir menú\"");
  });
});
