/**
 * mobile-and-status.test.ts — Pruebas unitarias para componentes Mobile First y StatusBadge.
 */
import { describe, it, expect, vi } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StatusBadge } from "../components/ui/StatusBadge";
import { MEMBER_NAV, STAFF_NAV } from "../components/dashboard/BottomNav";
import { cn } from "../lib/utils";

describe("StatusBadge Component", () => {
  it("1. renderiza badge activo con fondo verde y etiqueta por defecto", () => {
    const html = renderToStaticMarkup(
      React.createElement(StatusBadge, { active: true })
    );

    expect(html).toContain("Activo");
    expect(html).toContain("bg-green-100");
    expect(html).toContain("text-green-700");
  });

  it("2. renderiza badge inactivo con fondo rojo y etiqueta por defecto", () => {
    const html = renderToStaticMarkup(
      React.createElement(StatusBadge, { active: false })
    );

    expect(html).toContain("Inactivo");
    expect(html).toContain("bg-red-100");
    expect(html).toContain("text-red-700");
  });

  it("3. permite personalizar etiquetas activas e inactivas", () => {
    const htmlActive = renderToStaticMarkup(
      React.createElement(StatusBadge, {
        active: true,
        activeLabel: "Publicado",
        inactiveLabel: "Borrador",
      })
    );
    expect(htmlActive).toContain("Publicado");

    const htmlInactive = renderToStaticMarkup(
      React.createElement(StatusBadge, {
        active: false,
        activeLabel: "Publicado",
        inactiveLabel: "Borrador",
      })
    );
    expect(htmlInactive).toContain("Borrador");
  });

  it("4. renderiza como botón interactivo cuando se provee onClick", () => {
    const handleClick = vi.fn();
    const html = renderToStaticMarkup(
      React.createElement(StatusBadge, {
        active: true,
        onClick: handleClick,
      })
    );

    expect(html).toContain("<button");
    expect(html).toContain('type="button"');
    expect(html).toContain("cursor-pointer");
  });
});

describe("BottomNav — Rutas y roles", () => {
  it("5. MEMBER_NAV contiene exactamente las 5 rutas para deportistas", () => {
    expect(MEMBER_NAV).toHaveLength(5);
    const hrefs = MEMBER_NAV.map((item) => item.href);
    expect(hrefs).toEqual([
      "/dashboard/profile",
      "/dashboard/missions",
      "/dashboard/training/links",
      "/dashboard/ranking",
      "/dashboard/feed",
    ]);
  });

  it("6. STAFF_NAV contiene exactamente las 5 rutas para staff/coach/owner", () => {
    expect(STAFF_NAV).toHaveLength(5);
    const hrefs = STAFF_NAV.map((item) => item.href);
    expect(hrefs).toEqual([
      "/dashboard",
      "/dashboard/members",
      "/dashboard/feed",
      "/dashboard/links",
      "/dashboard/settings",
    ]);
  });
});

describe("cn() Utility", () => {
  it("7. concatena clases ignorando valores falsy", () => {
    const isHidden = false;
    const result = cn("btn", isHidden && "btn-hidden", undefined, "btn-primary", null);
    expect(result).toBe("btn btn-primary");
  });
});
