/**
 * dashboard.spec.ts — E2E Smoke Test de Dashboard
 */
import { test, expect } from "@playwright/test";
import { performLogin } from "./utils";

test.describe("E2E: Dashboard", () => {
  test("3. dashboard visible tras autenticación", async ({ page }) => {
    await performLogin(page);
    await page.goto("/dashboard");

    const headerTitle = page.getByText("Bienvenida de nuevo");
    await expect(headerTitle).toBeVisible({ timeout: 10_000 });

    const statusBadge = page.getByText("Estado del club: Activo");
    await expect(statusBadge).toBeVisible();
  });
});