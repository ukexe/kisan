import { expect, type Page } from "@playwright/test";

export async function loginReviewer(page: Page): Promise<void> {
  await page.goto("/login");
  await expect(
    page.getByRole("heading", { name: /Open the synthetic citizen demo/i }),
  ).toBeVisible();
  await page.getByLabel("Username").fill("reviewer@kisansahayak.demo");
  await page.getByLabel("Password").fill("KISAN-DEMO-2026");
  await page.getByRole("button", { name: /Open my synthetic demo/i }).click();
  await expect(page).toHaveURL(/\/app$/);
  await expect(
    page.getByRole("heading", { name: /Everything you need, in one place/i }),
  ).toBeVisible();
}

export async function startSmsSession(page: Page): Promise<void> {
  const menu = page.getByRole("button", { name: "Open application navigation" });
  if (await menu.isVisible()) {
    await menu.click();
  }
  await page.getByRole("link", { name: "SMS access", exact: true }).click();
  await page.getByRole("link", { name: /Open the guided message-to-recovery journey/i }).click();
  await expect(page).toHaveURL(/\/conversation$/);
  const start = page.getByRole("button", { name: /Start synthetic messages/i });
  await expect(start).toBeVisible();
  await start.click();
  await expect(page.getByLabel("Type a message")).toBeEnabled();
}
