/**
 * exercises-live.spec.ts — Verifica AUD-005 (crear ejercicio aparece sin recargar)
 */
import { test, expect } from "@playwright/test";
import { performLogin } from "./utils";

test.describe("E2E: Actualización en vivo de Ejercicios (AUD-005)", () => {
  test("5. crear ejercicio aparece inmediatamente sin recargar la página", async ({ page }) => {
    await performLogin(page);
    await page.goto("/dashboard/training/exercises");

    const exerciseName = `Salto E2E Live ${Date.now()}`;
    await page.getByRole("button", { name: /Nuevo ejercicio|Crear ejercicio/i }).click();
    await page.locator("#exercise-name").fill(exerciseName);
    await page.getByRole("button", { name: /Guardar Ejercicio/i }).click();

    // Debe aparecer en pantalla sin invocar page.reload()
    await expect(page.getByText(exerciseName).first()).toBeVisible({ timeout: 10_000 });
  });
});
