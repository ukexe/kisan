import { expect, test } from "@playwright/test";
import { expectNoClippedText, expectNoUnexpectedOverflow, setUiTheme } from "./helpers";

test("TEST-DOC launch page explains PM-KISAN and opens reviewer access", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  const skipLink = page.getByRole("link", { name: "Skip to main content" });
  await page.keyboard.press("Tab");
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: /Tell us what happened\. Get the next action/i,
    }),
  ).toBeVisible();
  await expect(page.getByText(/Status → why → who → action → recheck/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: "AI understands; rules decide" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Start with the task, not the department" }),
  ).toBeVisible();

  let howItWorks = page.getByRole("link", { name: "How it works", exact: true }).first();
  if (!(await howItWorks.isVisible())) {
    const menu = page.getByRole("button", { name: "Open navigation" });
    await menu.click();
    await expect(page.getByRole("button", { name: "Close navigation" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    if (testInfo.project.name.includes("mobile")) {
      await page.keyboard.press("Escape");
      const reopenedMenu = page.getByRole("button", { name: "Open navigation" });
      await expect(reopenedMenu).toBeFocused();
      await reopenedMenu.click();
    }
    howItWorks = page.getByRole("link", { name: "How it works", exact: true }).last();
  }
  await howItWorks.click();
  await expect(
    page.getByRole("heading", {
      name: "One plain-language path from problem to next step",
    }),
  ).toBeVisible();

  await page
    .getByRole("link", { name: "Open the complete synthetic trial", exact: true })
    .last()
    .click();
  await expect(
    page.getByRole("heading", { name: "Open the synthetic citizen demo" }),
  ).toBeVisible();
  await expect(page.getByLabel("Username")).toHaveValue("");
  await expect(page.getByLabel("Password")).toHaveValue("");
  await expect(page.getByLabel("Username")).toHaveAttribute("autocomplete", "off");
  await expect(page.getByLabel("Password")).toHaveAttribute("autocomplete", "off");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex,nofollow");
  await expectNoUnexpectedOverflow(page);
  await expectNoClippedText(page);
});

test("TEST-DOC public recovery preserves requested destination and theme preference", async ({
  page,
}) => {
  await page.goto("/");
  const message = page.getByLabel("What went wrong?");
  await message.fill("पीएम किसान का पैसा नहीं आया");
  await page.getByRole("button", { name: "Show my next action" }).click();
  const result = page.locator(".public-trial-result");
  await expect(result.getByRole("heading", { name: "Payment not received" })).toBeVisible();
  await expect(result.getByRole("heading", { name: "Complete or verify eKYC" })).toBeVisible();
  await expect(
    result.getByRole("heading", { name: "Ask the bank to verify DBT/NPCI mapping" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Open the complete recovery trial" }).click();
  await expect(
    page.getByRole("heading", { name: "Open the synthetic citizen demo" }),
  ).toBeVisible();

  await setUiTheme(page, "dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.getByLabel("Username").fill("reviewer@kisansahayak.demo");
  await page.getByLabel("Password").fill("KISAN-DEMO-2026");
  await page.getByRole("button", { name: /Open my synthetic demo/i }).click();
  await expect(page).toHaveURL(/\/payments$/);
  await expect(
    page.getByRole("main").getByRole("heading", { level: 1, name: "Your PM-KISAN payments" }),
  ).toBeVisible({ timeout: 45_000 });
});
