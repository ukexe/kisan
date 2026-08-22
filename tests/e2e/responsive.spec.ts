import { expect, test } from "@playwright/test";
import { loginReviewer } from "./helpers";

for (const width of [360, 375, 390, 412]) {
  test(`TEST-MOBILE ${width}px keeps the primary action accessible`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-chromium", "Viewport matrix runs once.");
    await page.setViewportSize({ width, height: 820 });
    await loginReviewer(page);
    const start = page.getByRole("button", { name: /Accept disclosure & start/i });
    await expect(start).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
  });
}
