import { expect, type Page } from "@playwright/test";

export async function loginReviewer(page: Page): Promise<void> {
  await page.goto("/login");
  await expect(
    page.getByRole("heading", { name: /Try the PM-KISAN recovery journey/i }),
  ).toBeVisible();
  await page.getByLabel("Username").fill("reviewer@kisansahayak.demo");
  await page.getByLabel("Password").fill("KISAN-DEMO-2026");
  await page.getByRole("button", { name: /Enter Kisan Sahayak/i }).click();
  await expect(page).toHaveURL(/\/app$/);
  await expect(
    page.getByRole("heading", { name: /Tell us the problem. Leave with the next safe action/i }),
  ).toBeVisible();
}

export async function startSmsSession(page: Page): Promise<void> {
  const start = page.getByRole("button", { name: /Accept disclosure & start/i });
  await expect(start).toBeVisible();
  await start.click();
  await expect(page.getByLabel("Synthetic SMS message")).toBeEnabled();
}
