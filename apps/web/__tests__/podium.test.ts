/**
 * podium.test.ts — Pruebas unitarias para el componente Podium del ranking.
 */
import { describe, it, expect } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Podium, { type PodiumMember } from "../app/dashboard/ranking/Podium";

describe("Podium Component — Renderizado y orden visual", () => {
  it("renderiza los 3 miembros en el orden visual 2º - 1º - 3º en el DOM", () => {
    const mockMembers: PodiumMember[] = [
      {
        position: 1,
        member: { firstName: "Sofia", lastName: "Gomez", avatarUrl: null },
        xp: 1500,
        level: 5,
      },
      {
        position: 2,
        member: { firstName: "Valentina", lastName: "Perez", avatarUrl: null },
        xp: 1200,
        level: 4,
      },
      {
        position: 3,
        member: { firstName: "Camila", lastName: "Rojas", avatarUrl: null },
        xp: 900,
        level: 3,
      },
    ];

    const html = renderToStaticMarkup(
      React.createElement(Podium, { members: mockMembers })
    );

    const idxSecond = html.indexOf("podium-step-2");
    const idxFirst = html.indexOf("podium-step-1");
    const idxThird = html.indexOf("podium-step-3");

    expect(idxSecond).toBeGreaterThan(-1);
    expect(idxFirst).toBeGreaterThan(-1);
    expect(idxThird).toBeGreaterThan(-1);

    // Verifica que el orden en el DOM sea estrictamente 2º luego 1º luego 3º
    expect(idxSecond).toBeLessThan(idxFirst);
    expect(idxFirst).toBeLessThan(idxThird);

    // Verifica presencia de la corona para el 1º lugar
    expect(html).toContain("👑");
  });
});
