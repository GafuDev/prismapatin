/**
 * dashboard-footer.test.ts — Pruebas unitarias para DashboardFooter.
 */
import { describe, it, expect } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DashboardFooter from "../components/dashboard/DashboardFooter";

describe("DashboardFooter Component", () => {
  it("1. DashboardFooter renderiza nombre del club + links genéricos + Prisma Patín © 2026", () => {
    const html = renderToStaticMarkup(
      React.createElement(DashboardFooter, {
        tenantName: "Club Hielo Azul",
        city: "Santiago",
        country: "Chile",
      })
    );

    expect(html).toContain("Club Hielo Azul");
    expect(html).toContain("Santiago, Chile");
    expect(html).toContain("Privacidad");
    expect(html).toContain("Términos");
    expect(html).toContain("Cookies");
    expect(html).toContain("Contacto");
    expect(html).toContain("Prisma Patín © 2026");
    expect(html).toContain("Powered by Prisma Patín");
    expect(html).toContain("pb-20 md:pb-8");
  });
});
