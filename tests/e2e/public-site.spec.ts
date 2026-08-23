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
      name: /Everything you need for PM-KISAN/i,
    }),
  ).toBeVisible();
  await expect(page.getByText(/Status → reason → responsible actor → next action/i)).toBeVisible();
  await expect(page.getByText(/AI may understand; deterministic rules decide/i)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Start with your task, not a department" }),
  ).toBeVisible();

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
      name: "Find it. Understand it. Recover through it.",
    }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Open the complete synthetic service" }).click();
  await expect(
    page.getByRole("heading", { name: "Open the redesigned PM-KISAN citizen experience" }),
  ).toBeVisible();
  await expect(page.getByLabel("Username")).toHaveValue("");
  await expect(page.getByLabel("Password")).toHaveValue("");
  await expect(page.getByLabel("Username")).toHaveAttribute("autocomplete", "off");
  await expect(page.getByLabel("Password")).toHaveAttribute("autocomplete", "off");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex,nofollow");

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflow).toBe(false);
});

test("TEST-DOC public interaction understands Hindi and theme preference persists", async ({
  page,
}) => {
  await page.goto("/");
  const message = page.getByLabel("How can we help?");
  await message.fill("पीएम किसान का पैसा नहीं आया");
  await page.getByRole("button", { name: "Find my service" }).click();
  await expect(
    page.getByRole("heading", { name: "Open the redesigned PM-KISAN citizen experience" }),
  ).toBeVisible();

  await page.getByLabel("Color theme").selectOption("dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("/login");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
