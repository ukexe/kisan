import { expect, test } from "@playwright/test";
import { loginReviewer } from "./helpers";

test("TEST-DEMO unresolved KS-93 produces only a gated unfiled packet", async ({ page }) => {
  test.setTimeout(240_000);
  await loginReviewer(page);
  await page.goto("/demo");
  await page.getByRole("button", { name: /Start packet fallback/i }).click();
  await expect(page).toHaveURL(/\/app$/);

  const input = page.getByLabel("Synthetic SMS message");
  await expect(input).toBeEnabled({ timeout: 90_000 });
  await input.fill("STATUS");
  await page.getByRole("button", { name: "Send synthetic SMS" }).click();
  await expect(page.getByRole("heading", { name: "1 issue found" })).toBeVisible({
    timeout: 90_000,
  });
  await page.getByRole("link", { name: "Open the full recovery plan" }).click();

  await expect(page.getByRole("heading", { name: "Draft query packet" })).toBeVisible();
  await page.getByRole("button", { name: "Generate synthetic draft" }).click();
  await expect(page.getByText("SYNTHETIC DRAFT ONLY - NOT FILED")).toBeVisible({
    timeout: 90_000,
  });
  await expect(page.getByText("NO", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Download" })).toBeVisible();
});
