import type { Page } from "@playwright/test";

export const DEMO_USER = {
  email: "admin@prisma.com",
  password: "prisma1234",
  tenantSlug: "prisma", // El campo que faltaba
};

export async function performLogin(page: Page) {
  // Usamos la URL por defecto por ahora para validar
  await page.goto("/auth/login");
  await page.fill('input[name="email"]', DEMO_USER.email);
  await page.fill('input[name="password"]', DEMO_USER.password);
  await page.fill('input[name="tenantSlug"]', DEMO_USER.tenantSlug);
  await page.click('button[type="submit"]');
  await page.waitForURL(/.*\/dashboard.*/);
}