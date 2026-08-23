import { expect, test } from "@playwright/test";
import { loginReviewer } from "./helpers";

test("TEST-CITIZEN registration, beneficiary map, and help are functional", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Full citizen flow runs once.");
  test.setTimeout(240_000);
  await loginReviewer(page);

  await page
    .getByRole("link", { name: /Register as a farmer/ })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Register without decoding the portal" }),
  ).toBeVisible();
  await page
    .getByRole("checkbox", { name: /I consent to this synthetic demo registration/i })
    .check();
  await page.getByRole("button", { name: "Continue to review" }).click();
  await expect(page.getByRole("heading", { name: "Check the registration details" })).toBeVisible();

  await page.getByRole("link", { name: "All services" }).click();
  await page.getByRole("link", { name: /Find my village list/ }).click();
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Find a village list without learning the hierarchy",
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Map" }).click();
  await expect(page.getByRole("img", { name: "Synthetic beneficiary coverage map" })).toBeVisible();
  await expect(
    page.getByText(/shapes do not represent political or administrative boundaries/i),
  ).toBeVisible();

  await page.getByRole("link", { name: "Help" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Understand PM-KISAN in plain language" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /Explain eKYC/i })).toBeVisible();
});

test("TEST-CITIZEN compact P2 refund flow creates a mock receipt", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Full citizen flow runs once.");
  test.setTimeout(180_000);
  await loginReviewer(page);
  await page.getByRole("link", { name: "Services" }).click();
  await page.getByRole("link", { name: /Refund benefits/ }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Refund ineligible benefits" }),
  ).toBeVisible();
  await page
    .getByRole("checkbox", { name: /I understand this creates only a mock refund/i })
    .check();
  await page.getByRole("button", { name: "Continue to review" }).click();
  await page.getByRole("button", { name: "Run mock verification" }).click();
  await expect(
    page.getByRole("heading", { name: "The demo fields passed synthetic checks" }),
  ).toBeVisible({ timeout: 45_000 });
  await page.getByRole("button", { name: "Submit to demo" }).click();
  await expect(page.getByRole("heading", { name: "Request saved in the demo" })).toBeVisible({
    timeout: 45_000,
  });
  await expect(page.getByText(/No money moved/i)).toBeVisible();
});

test("TEST-CITIZEN dark Hindi mode reflows at 390px", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Viewport matrix runs once.");
  await page.setViewportSize({ width: 390, height: 844 });
  await loginReviewer(page);
  await page.getByLabel("Language").selectOption("hi");
  await page.getByLabel("Color theme").selectOption("dark");
  await expect(page.locator("html")).toHaveAttribute("lang", "hi");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("link", { name: "भुगतान" })).toBeAttached();
  await expect(page.getByText(/हिन्दी सरल-भाषा मोड चालू है/i)).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflow).toBe(false);
});
