import { expect, test } from "@playwright/test";

test("TEST-DEMO unresolved case produces an unfiled packet", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "Packet fallback runs once on desktop.");
  await page.goto("/app");
  await page.getByRole("button", { name: /KS-93/ }).click();
  await expect(page.getByRole("heading", { name: "Payment response pending" })).toBeVisible({
    timeout: 45_000,
  });
  await expect(page.getByText("PMK-F009").first()).toBeVisible({ timeout: 45_000 });
  await page.getByRole("link", { name: "Open full case workspace" }).click();
  await page.getByRole("button", { name: "Generate synthetic draft" }).click();
  await expect(page.getByText("SYNTHETIC DRAFT ONLY - NOT FILED")).toBeVisible({
    timeout: 90_000,
  });
  await expect(page.getByText("NO", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Download" })).toBeVisible();
});
