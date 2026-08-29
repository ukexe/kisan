import { expect, test } from "@playwright/test";
import { loginReviewer, startSmsSession } from "./helpers";

test("TEST-DEMO canonical recovery keeps YES and CHECK separate", async ({ page }) => {
  test.setTimeout(300_000);
  await loginReviewer(page);
  await startSmsSession(page);

  const input = page.getByLabel("Type a message");
  const sendSms = async (body: string) => {
    await expect(input).toBeEnabled({ timeout: 90_000 });
    await input.fill(body);
    await page.getByRole("button", { name: "Send synthetic message" }).click();
  };

  await sendSms("PM Kisan ka paisa nahi aaya");
  await expect(
    page.getByRole("heading", { name: "We found 2 things that need action" }),
  ).toBeVisible({
    timeout: 90_000,
  });
  await expect(
    page.getByRole("heading", { name: "Complete eKYC through an official route" }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Verify bank DBT / NPCI mapper" }).first(),
  ).toBeVisible();

  await sendSms("DONE");
  await expect(
    page.getByRole("heading", {
      name: /Confirm your self-report|Apne self-report ko confirm karein/i,
    }),
  ).toBeVisible({ timeout: 90_000 });
  await expect(page.getByText(/YES confirm/i).last()).toBeVisible({ timeout: 90_000 });
  await sendSms("YES");
  await expect(
    page.getByRole("heading", {
      name: /Self-report recorded; recheck separately|Self-report record hua; recheck alag se karein/i,
    }),
  ).toBeVisible({ timeout: 90_000 });
  await expect(
    page.getByText(/did not update PM-KISAN|PM-KISAN.*update nahi hua/i).last(),
  ).toBeVisible({
    timeout: 90_000,
  });
  await expect(
    page.getByRole("heading", { name: "Complete eKYC through an official route" }).first(),
  ).toBeVisible();

  await sendSms("CHECK");
  await expect(
    page.getByRole("heading", {
      name: /Continue the current recovery step|Current recovery step jaari rakhein/i,
    }),
  ).toBeVisible({
    timeout: 90_000,
  });
  await expect(
    page.getByText(/Synthetic recheck complete|synthetic recheck poora/i).last(),
  ).toBeVisible({
    timeout: 90_000,
  });
  await expect(
    page.getByRole("heading", { name: "We found 1 thing that needs action" }),
  ).toBeVisible({
    timeout: 90_000,
  });
  await expect(
    page.getByRole("heading", { name: "Verify bank DBT / NPCI mapper" }).first(),
  ).toBeVisible();

  await sendSms("bank wala kar diya");
  await expect(page.getByText(/confirmation only|sirf aapki confirmation/i).last()).toBeVisible({
    timeout: 90_000,
  });
  await expect(
    page.getByRole("heading", { name: "Verify bank DBT / NPCI mapper" }).first(),
  ).toBeVisible();
  await sendSms("haan");
  await expect(
    page.getByText(/Synthetic recheck complete|synthetic recheck poora/i).last(),
  ).toBeVisible({
    timeout: 90_000,
  });
  await expect(page.getByRole("heading", { name: "The visible steps are clear" })).toBeVisible({
    timeout: 90_000,
  });

  await page.getByRole("link", { name: "See what happens next" }).click();
  await expect(page.getByRole("heading", { name: "Recovery actions completed" })).toBeVisible({
    timeout: 30_000,
  });
  await page.getByRole("button", { name: "Show the synthetic payment outcome" }).click();
  await expect(page.getByText(/synthetic credited state/i).first()).toBeVisible({
    timeout: 90_000,
  });
  await expect(page.getByText(/not a payment guarantee|no real payment/i).first()).toBeVisible();
});
