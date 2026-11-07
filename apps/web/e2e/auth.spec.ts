/**
 * auth.spec.ts — E2E Smoke Tests de Autenticación
 */
import { test, expect } from "@playwright/test";
import { performLogin, DEMO_USER } from "./utils";

test.describe("E2E: Autenticación", () => {
  test("1. login exitoso con credenciales demo", async ({ page }) => {
    await performLogin(page);
    await expect(page).toHaveURL(/.*\/dashboard.*/);
  });

  test("2. credenciales inválidas son rechazadas", async ({ page }) => {
    await page.goto("/auth/login");
    await page.fill('input[name="email"]', DEMO_USER.email);
    await page.fill('input[name="password"]', "PasswordErronea123!");
    await page.fill('input[name="tenantSlug"]', DEMO_USER.tenantSlug);
    await page.click('button[type="submit"]');

    // Buscamos el mensaje de error que pinta nuestro LoginForm
    await expect(page.getByText("Credenciales inválidas o club no encontrado.")).toBeVisible({ timeout: 10_000 });
  });
});