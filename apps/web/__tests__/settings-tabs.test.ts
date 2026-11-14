/**
 * settings-tabs.test.ts — Pruebas unitarias para Sidebar y Settings tabs.
 */
import { describe, it, expect, vi } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Sidebar, { getVisibleMenuItems } from "../components/dashboard/Sidebar";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
}));

vi.mock("next-auth/react", () => ({
  signOut: vi.fn(),
}));

vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
      React.createElement("div", props, children),
  },
}));

vi.mock("../lib/confirm", () => ({
  confirmAction: vi.fn(),
}));

describe("V2.8E.3 Settings & Sidebar", () => {
  it("1. getVisibleMenuItems('OWNER') no incluye /dashboard/profile", () => {
    const ownerItems = getVisibleMenuItems("OWNER");
    const hasProfile = ownerItems.some((item) => item.href === "/dashboard/profile");
    expect(hasProfile).toBe(false);
  });

  it("2. getVisibleMenuItems('MEMBER') incluye /dashboard/profile", () => {
    const memberItems = getVisibleMenuItems("MEMBER");
    const hasProfile = memberItems.some((item) => item.href === "/dashboard/profile");
    expect(hasProfile).toBe(true);
  });

  it("3. Sidebar renderiza 'Cerrar sesión' en posición superior antes de la navegación", () => {
    const html = renderToStaticMarkup(React.createElement(Sidebar, { role: "OWNER" }));
    const logoutIndex = html.indexOf("Cerrar sesión");
    const navIndex = html.indexOf("/dashboard");

    expect(logoutIndex).toBeGreaterThan(-1);
    expect(navIndex).toBeGreaterThan(-1);
    expect(logoutIndex).toBeLessThan(navIndex);
  });
});
