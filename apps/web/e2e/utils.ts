import type { Page } from "@playwright/test";

export const DEMO_USER = {
  email: process.env.E2E_ADMIN_EMAIL || "admin@prisma.com",
  password: process.env.E2E_ADMIN_PASSWORD || process.env.SEED_ADMIN_PASSWORD || "",
  tenantSlug: process.env.E2E_TENANT_SLUG || "prisma",
};

export async function performLogin(page: Page) {
  if (!DEMO_USER.password) {
    throw new Error(
      "Define E2E_ADMIN_PASSWORD o SEED_ADMIN_PASSWORD para ejecutar las pruebas E2E."
    );
  }
  await page.goto("/auth/login");
  await page.fill('input[name="email"]', DEMO_USER.email);
  await page.fill('input[name="password"]', DEMO_USER.password);
  await page.fill('input[name="tenantSlug"]', DEMO_USER.tenantSlug);
  await page.click('button[type="submit"]');
  await page.waitForURL(/.*\/dashboard.*/);
}
