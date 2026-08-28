import { expect, test } from "@playwright/test";
import { loginReviewer } from "./helpers";

for (const width of [320, 360, 375, 390, 412]) {
  test(`TEST-MOBILE ${width}px keeps the primary action accessible`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-chromium", "Viewport matrix runs once.");
    await page.setViewportSize({ width, height: 820 });
    await loginReviewer(page);
    const payment = page.getByRole("link", { name: /Open Payment Centre/i });
    await expect(payment).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
  });
}
