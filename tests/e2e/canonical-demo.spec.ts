import { expect, test } from "@playwright/test";
import { loginReviewer, startSmsSession } from "./helpers";

test("TEST-DEMO canonical recovery keeps YES and CHECK separate", async ({ page }) => {
  test.setTimeout(300_000);
  await loginReviewer(page);
  await startSmsSession(page);

  const input = page.getByLabel("Synthetic SMS message");
  const sendSms = async (body: string) => {
    await expect(input).toBeEnabled({ timeout: 90_000 });
    await input.fill(body);
    await page.getByRole("button", { name: "Send synthetic SMS" }).click();
  };

  await sendSms("PM Kisan ka paisa nahi aaya");
  await expect(page.getByRole("heading", { name: "2 separate issues found" })).toBeVisible({
    timeout: 90_000,
  });
  await expect(page.getByRole("heading", { name: "eKYC needs action" }).first()).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Bank DBT / NPCI mapper is not ready" }).first(),
  ).toBeVisible();

  await sendSms("DONE");
  await expect(page.getByText(/YES confirm/i).last()).toBeVisible({ timeout: 90_000 });
  await sendSms("YES");
  await expect(
    page.getByText(/did not update PM-KISAN|PM-KISAN update nahi hua/i).last(),
  ).toBeVisible({
    timeout: 90_000,
  });
  await expect(page.getByText("eKYC needs action").first()).toBeVisible();

  await sendSms("CHECK");
  await expect(page.getByText(/Mocked recheck complete|mocked recheck poora/i).last()).toBeVisible({
    timeout: 90_000,
  });
  await expect(page.getByRole("heading", { name: "1 issue found" })).toBeVisible({
    timeout: 90_000,
  });
  await expect(
    page.getByRole("heading", { name: "Bank DBT / NPCI mapper is not ready" }).first(),
  ).toBeVisible();

  await sendSms("DONE");
  await sendSms("YES");
  await expect(
    page.getByText(/did not update PM-KISAN|PM-KISAN update nahi hua/i).last(),
  ).toBeVisible({
    timeout: 90_000,
  });
  await sendSms("CHECK");
  await expect(page.getByRole("heading", { name: "Visible prerequisites are clear" })).toBeVisible({
    timeout: 90_000,
  });

  await page.getByRole("link", { name: "Continue to the synthetic payment step" }).click();
  await expect(page.getByRole("heading", { name: "Actor-owned tasks" })).toBeVisible({
    timeout: 30_000,
  });
  await page.getByRole("button", { name: "Run synthetic payment cycle" }).click();
  await expect(page.getByText("Payment credited").first()).toBeVisible({ timeout: 90_000 });
  await expect(page.getByText(/not a payment guarantee|no real payment/i).first()).toBeVisible();
});
