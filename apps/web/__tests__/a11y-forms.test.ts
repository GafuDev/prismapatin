import { describe, it, expect, vi } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));

import ExerciseForm from "../../../packages/exercise/src/components/ExerciseForm";
import LoginForm from "../app/auth/login/LoginForm";

describe("Accesibilidad de formularios (AUD-020)", () => {
  it("ExerciseForm asocia todos los labels con htmlFor/id y expone aria-label", () => {
    const html = renderToStaticMarkup(React.createElement(ExerciseForm, { onClose: () => {} }));
    const forMatches = [...html.matchAll(/for="([^"]+)"/g)].map((m) => m[1]);
    expect(forMatches).toEqual([
      "exercise-name",
      "exercise-category",
      "exercise-muscle",
      "exercise-equipment",
      "exercise-sets",
      "exercise-amount",
      "exercise-rest",
      "exercise-description",
    ]);
    for (const id of forMatches) {
      expect(html).toContain(`id="${id}"`);
    }
    expect(html).toContain('aria-label="Cerrar formulario"');
  });

  it("LoginForm asocia email, password y club con htmlFor/id", () => {
    const html = renderToStaticMarkup(
      React.createElement(LoginForm, { showTenantSelector: true })
    );
    for (const id of ["login-email", "login-password", "login-tenant"]) {
      expect(html).toContain(`for="${id}"`);
      expect(html).toContain(`id="${id}"`);
    }
  });
});
