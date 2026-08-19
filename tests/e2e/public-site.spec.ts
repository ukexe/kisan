import { expect, test } from "@playwright/test";

test("TEST-DOC launch page explains the product and opens the prototype", async ({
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
      name: /A payment status should not be the end of the story/i,
    }),
  ).toBeVisible();
  await expect(page.getByText(/Independent hackathon prototype/i).first()).toBeVisible();
  await expect(page.getByText(/Rules decide; AI understands and explains/i)).toBeVisible();
  const howItWorks = page.getByRole("link", { name: "How it works" }).first();
  if (!(await howItWorks.isVisible())) {
    await page.getByRole("button", { name: "Open navigation" }).click();
  }
  await howItWorks.click();
  await expect(
    page.getByRole("heading", { name: "A message becomes an auditable recovery workflow" }),
  ).toBeVisible();
  const firstArchitectureTab = page.getByRole("tab").first();
  await firstArchitectureTab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab").nth(1)).toHaveAttribute("aria-selected", "true");
  await page.getByRole("link", { name: "Try Kisan Sahayak" }).first().click();
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: /Send one message. See what blocks the payment/i,
    }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex,nofollow");

  if (testInfo.project.name.includes("mobile")) {
    const menu = page.getByRole("button", { name: "Open application navigation" });
    await menu.click();
    await expect(page.getByRole("link", { name: "SMS workspace" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Open application navigation" })).toBeFocused();
  }

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflow).toBe(false);
});
