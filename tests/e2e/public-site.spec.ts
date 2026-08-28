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
      name: /Tell us what you need/i,
    }),
  ).toBeVisible();
  await expect(page.getByText(/Status → why → who → next step/i)).toBeVisible();
  await expect(page.getByText(/AI may understand; deterministic rules decide/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Choose what you want to do" })).toBeVisible();

  const howItWorks = page.getByRole("link", { name: "See the difference" }).first();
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
      name: "See the difference",
    }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Open the complete synthetic service" }).click();
  await expect(
    page.getByRole("heading", { name: "Open the synthetic citizen demo" }),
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
  const message = page.getByLabel("What happened?");
  await message.fill("पीएम किसान का पैसा नहीं आया");
  await page.getByRole("button", { name: "Understand my need" }).click();
  await page.getByRole("button", { name: "Open this service" }).click();
  await expect(
    page.getByRole("heading", { name: "Open the synthetic citizen demo" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("/login");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
