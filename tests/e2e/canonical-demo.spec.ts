import { expect, test } from "@playwright/test";

test("TEST-DEMO canonical SMS recovery reaches synthetic credit", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "Canonical flow runs once on desktop.");
  test.setTimeout(300_000);

  await page.goto("/app");
  const input = page.getByLabel("Synthetic SMS message").first();
  if (!(await input.isEnabled())) {
    const start = page
      .getByRole("button", { name: /Start canonical demo|Accept disclosure & start/ })
      .first();
    await expect(start).toBeVisible({ timeout: 30_000 });
    await start.click();
  }
  await expect(input).toBeEnabled({ timeout: 90_000 });
  const sendSms = async (body: string) => {
    await expect(input).toBeEnabled({ timeout: 90_000 });
    await input.fill(body);
    await page.getByRole("button", { name: "Send synthetic SMS" }).first().click();
  };

  await sendSms("PM Kisan ka paisa nahi aaya");
  await expect(page.getByText(/2 blocker/i).first()).toBeVisible({ timeout: 90_000 });
  await expect(page.getByText("PMK-F001").first()).toBeVisible();
  await expect(page.getByText("PMK-F003").first()).toBeVisible();

  await sendSms("DONE");
  await expect(page.getByText(/YES confirm/i).last()).toBeVisible({ timeout: 90_000 });
  await sendSms("YES");
  await expect(page.getByText("eKYC complete").first()).toBeVisible({ timeout: 90_000 });

  await sendSms("DONE");
  await expect(page.getByText(/YES confirm/i).last()).toBeVisible({ timeout: 90_000 });
  await sendSms("YES");
  await expect(page.getByText("Visible prerequisites are clear").first()).toBeVisible({
    timeout: 90_000,
  });

  await page.getByRole("link", { name: "Open full case workspace" }).click();
  await expect(page.getByRole("heading", { name: "Actor-owned tasks" })).toBeVisible({
    timeout: 30_000,
  });
  await page.getByRole("button", { name: "Run synthetic payment cycle" }).click();
  await expect(page.getByText("Payment credited").first()).toBeVisible({ timeout: 90_000 });
  await expect(page.getByText(/not a payment guarantee|no real payment/i).first()).toBeVisible();
});
