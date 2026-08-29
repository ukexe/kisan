import { expect, test } from "@playwright/test";
import {
  expectNoClippedText,
  expectNotCoveredByFixedUi,
  expectNoUnexpectedOverflow,
  expectVisibleFocus,
  loginReviewer,
  navigateInsideApp,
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

const ROUTES_BY_WIDTH: Record<number, readonly string[]> = {
  320: ["/app", "/payments", "/conversation"],
  360: ["/services", "/profile/mobile", "/sms"],
  390: ["/beneficiaries", "/grievances", "/registration"],
  412: ["/help", "/manage/refund", "/ekyc"],
  768: ["/resources", "/registration/status"],
  1024: ["/app", "/payments", "/internal/reviewer"],
  1280: ["/services", "/beneficiaries", "/sms"],
};

test("TEST-GEOMETRY public and login routes reflow at representative widths", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Geometry matrix runs once.");
  test.setTimeout(300_000);

  for (const viewport of VIEWPORTS) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expectNoUnexpectedOverflow(page);
    await expectNoClippedText(page);
    await expectNotCoveredByFixedUi(page.getByRole("button", { name: "Show my next action" }));

    await page.goto("/login");
    await page.evaluate(() => document.fonts.ready);
    await expectNoUnexpectedOverflow(page);
    await expectNoClippedText(page);
    await expectNotCoveredByFixedUi(page.getByRole("button", { name: /Open my synthetic demo/i }));
  }
});

test("TEST-GEOMETRY authenticated representative routes expose clipping and overflow", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Geometry matrix runs once.");
  test.setTimeout(600_000);
  await page.setViewportSize(VIEWPORTS[0]);
  await loginReviewer(page);

  for (const viewport of VIEWPORTS) {
    await page.setViewportSize(viewport);
    for (const route of ROUTES_BY_WIDTH[viewport.width] ?? []) {
      await navigateInsideApp(page, route);
      await page.evaluate(() => document.fonts.ready);
      const heading = page.locator("#app-main-content").getByRole("heading", { level: 1 }).first();
      await expectNotCoveredByFixedUi(heading);
      await expectNoUnexpectedOverflow(page);
      await expectNoClippedText(page);
    }
  }
});

for (const viewport of VIEWPORTS.filter(({ width }) => width <= 412)) {
  test(`TEST-GEOMETRY ${viewport.width}px SMS actions clear fixed navigation`, async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-chromium", "Fixed-nav matrix runs once.");
    await page.setViewportSize(viewport);
    await loginReviewer(page);

    await navigateInsideApp(page, "/sms");
    const smsStart = page.getByRole("button", { name: "Start synthetic messages" }).first();
    await expectNotCoveredByFixedUi(smsStart);
    await expectVisibleFocus(smsStart);
    await expectNotCoveredByFixedUi(
      page.getByRole("link", { name: "Open the guided message-to-recovery journey" }),
    );

    await navigateInsideApp(page, "/conversation");
    const conversationStart = page
      .getByRole("button", { name: "Start synthetic messages" })
      .first();
    await expectNotCoveredByFixedUi(conversationStart);
    await expectVisibleFocus(conversationStart);
    await expect(page.getByRole("navigation", { name: "Primary mobile navigation" })).toBeVisible();
  });
}
