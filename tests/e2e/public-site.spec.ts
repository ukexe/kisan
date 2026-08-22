import { expect, test } from "@playwright/test";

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
      name: /Do not make citizens learn the system/i,
    }),
  ).toBeVisible();
  await expect(page.getByText(/Three Rs. 2,000 installments/i)).toBeVisible();
  await expect(page.getByText(/Rules decide; AI understands and explains/i)).toBeVisible();

  const howItWorks = page.getByRole("link", { name: "How it works" }).first();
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
  }
  await howItWorks.click();
  await expect(
    page.getByRole("heading", {
      name: "The case keeps the citizen oriented until recheck or escalation",
    }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Try Kisan Sahayak" }).first().click();
  await expect(
    page.getByRole("heading", { name: "Try the PM-KISAN recovery journey" }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex,nofollow");

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflow).toBe(false);
});
