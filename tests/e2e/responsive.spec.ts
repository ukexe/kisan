import { expect, test } from "@playwright/test";
import {
  expectNoClippedText,
  expectNotCoveredByFixedUi,
  expectNoUnexpectedOverflow,
  loginReviewer,
} from "./helpers";

const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 412, height: 915 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 900 },
] as const;

for (const { width, height } of VIEWPORTS) {
  test(`TEST-MOBILE ${width}px keeps the primary action accessible`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-chromium", "Viewport matrix runs once.");
    await page.setViewportSize({ width, height });
    await loginReviewer(page);
    const payment = page.getByRole("link", { name: /Open Payment Centre/i });
    await expect(payment).toBeVisible();
    await expectNotCoveredByFixedUi(payment);
    await expectNoUnexpectedOverflow(page);
    await expectNoClippedText(page);

    if (width < 1024) {
      await expect(
        page.getByRole("navigation", { name: "Primary mobile navigation" }),
      ).toBeVisible();
      await expect(page.locator(".app-sidebar")).toHaveCount(0);
    } else {
      await expect(
        page.getByRole("complementary", { name: "Application navigation and account actions" }),
      ).toBeVisible();
      await expect(page.getByRole("navigation", { name: "Primary mobile navigation" })).toHaveCount(
        0,
      );
    }
  });
}

test("TEST-RESPONSIVE public navigation changes only at the expansive boundary", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Breakpoint assertion runs once.");
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Open navigation" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Public primary navigation" })).toBeHidden();

  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(page.getByRole("navigation", { name: "Public primary navigation" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open navigation" })).toBeHidden();
});
