import { expect, test } from "@playwright/test";
import { loginReviewer } from "./helpers";

test("TEST-DEMO unresolved KS-93 produces only a gated unfiled packet", async ({ page }) => {
  test.setTimeout(240_000);
  await loginReviewer(page);
  await page.evaluate(() => {
    window.history.pushState({}, "", "/internal/reviewer");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await expect(page).toHaveURL(/\/internal\/reviewer$/);
  await page.getByRole("button", { name: /Start packet fallback/i }).click();
  await expect(page).toHaveURL(/\/conversation$/);

  const input = page.getByLabel("Type a message");
  await expect(input).toBeEnabled({ timeout: 90_000 });
  await input.fill("STATUS");
  await page.getByRole("button", { name: "Send synthetic message" }).click();
  await expect(page.getByRole("heading", { name: "No citizen action right now" })).toBeVisible({
    timeout: 90_000,
  });
  await page.getByRole("link", { name: "Open the full recovery plan" }).click();

  await expect(page.getByRole("heading", { name: "Prepare a factual draft" })).toBeVisible();
  await page.getByRole("button", { name: "Prepare draft" }).click();
  await expect(page.getByText("SYNTHETIC DRAFT · NOT FILED", { exact: true })).toBeVisible({
    timeout: 90_000,
  });
  const download = page.getByRole("button", { name: "Download" });
  await expect(download).toBeDisabled();
  await page
    .getByRole("checkbox", { name: /I reviewed the statement, timeline, actions, evidence/i })
    .check();
  await page
    .getByRole("checkbox", {
      name: /I understand this is a synthetic draft and has not been filed/i,
    })
    .check();
  await expect(download).toBeEnabled();
  await expect(page.getByText(/Filing status: Not filed in prototype/i)).toBeVisible();
});
