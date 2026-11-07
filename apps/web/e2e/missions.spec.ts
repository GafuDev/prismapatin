/**
 * missions.spec.ts — E2E Smoke Test de Misiones
 */
import { test, expect } from "@playwright/test";
import { performLogin } from "./utils";

test.describe("E2E: Misiones", () => {
  test("4. reclamo y visualización de misiones", async ({ page }) => {
    await performLogin(page);
    await page.goto("/dashboard/missions");

    // Verificar que estamos en la ruta correcta
    await expect(page).toHaveURL(/.*\/dashboard\/missions.*/);

    // Verificar que hay algún título visible (h1 o h2)
    const title = page.locator("h1, h2").first();
    await expect(title).toBeVisible({ timeout: 10_000 });

    // Verificar el botón de completar
    const completeButton = page.locator("button:has-text('Completar')").first();
    if (await completeButton.count() > 0) {
      await completeButton.click();
      await expect(page.getByText("Completada").first()).toBeVisible({ timeout: 5_000 });
    }
  });
});