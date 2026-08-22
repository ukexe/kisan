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
      name: /Tell Kisan Sahayak what went wrong/i,
    }),
  ).toBeVisible();
  await expect(page.getByText(/Three Rs. 2,000 installments/i)).toBeVisible();
  await expect(page.getByText(/AI understands; rules decide/i)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Say the problem, not the menu number" }),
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
      name: "One conversation, one truthful workflow",
    }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Try Kisan Sahayak" }).first().click();
  await expect(
    page.getByRole("heading", { name: "Try the PM-KISAN recovery journey" }),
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
  const message = page.getByLabel("Tell Kisan Sahayak what went wrong");
  await message.fill("पीएम किसान का पैसा नहीं आया");
  await page.getByRole("button", { name: "Understand this message" }).click();
  await expect(
    page
      .getByRole("region", { name: "Say the problem, not the menu number" })
      .getByText("Payment not received", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/Hindi · deterministic public preview/i)).toBeVisible();

  await page.getByLabel("Color theme").selectOption("dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("/login");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
