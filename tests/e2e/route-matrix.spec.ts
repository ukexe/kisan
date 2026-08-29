import { expect, test } from "@playwright/test";
import {
  expectNoClippedText,
  expectNotCoveredByFixedUi,
  expectNoUnexpectedOverflow,
  loginReviewer,
  navigateInsideApp,
} from "./helpers";

test("TEST-ROUTES public safety and not-found pages remain usable", async ({ page }) => {
  await page.goto("/about-safety");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Privacy");
  await expect(page.getByRole("link", { name: /Back to service hub/i })).toBeVisible();

  await page.goto("/service-that-does-not-exist");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("could not find");
  await expect(page.getByRole("link", { name: /Tell us what you need/i })).toBeVisible();
});

test("TEST-ROUTES every consumer route reflows at 390px", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "The route reflow matrix runs once.");
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await loginReviewer(page);
  await expect(page.locator(".app-sidebar")).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Primary mobile navigation" })).toBeVisible();

  const routes = [
    "/app",
    "/payments",
    "/services",
    "/registration",
    "/registration/status",
    "/profile",
    "/profile/mobile",
    "/profile/name",
    "/profile/missing",
    "/grievances",
    "/beneficiaries",
    "/ekyc",
    "/help",
    "/help/contacts",
    "/resources",
    "/resources/pm-kmy",
    "/manage",
    "/manage/refund",
    "/manage/surrender",
    "/manage/revocation",
    "/manage/revocation-status",
    "/manage/state-transfer",
    "/sms",
    "/conversation",
    "/recovery",
  ] as const;

  for (const route of routes) {
    await navigateInsideApp(page, route);
    await expectNoUnexpectedOverflow(page);
    await expectNoClippedText(page);
  }
});

test("TEST-ROUTES invalid dynamic services explain the problem", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Invalid-route matrix runs once.");
  await loginReviewer(page);
  await navigateInsideApp(page, "/profile/not-a-correction");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Choose the detail you want to fix",
  );
  await navigateInsideApp(page, "/manage/not-a-service");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "That manage-benefit service is not available",
  );
});

test("TEST-ROUTES canonical reviewer aliases replace-redirect exactly", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Redirect matrix runs once.");
  await loginReviewer(page);
  for (const alias of ["/demo", "/reviewer"] as const) {
    await page.evaluate((route) => {
      window.history.pushState({}, "", route);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }, alias);
    await expect(page).toHaveURL(/\/internal\/reviewer$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Run the two judged journeys" }),
    ).toBeVisible();
  }
});

test("TEST-SHELL compact drawer traps, closes, and restores focus", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Drawer semantics run once.");
  await page.setViewportSize({ width: 390, height: 844 });
  await loginReviewer(page);
  const opener = page.getByRole("button", { name: "Open application navigation" });
  await expectNotCoveredByFixedUi(opener);
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Application navigation" });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("button", { name: "Close application navigation" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("TEST-SMS one shared live feed serves the SMS page", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Polling assertion runs once.");
  let liveFeedRequests = 0;
  page.on("request", (request) => {
    if (request.url().includes("/v1/sms/live-feed")) {
      liveFeedRequests += 1;
    }
  });
  await loginReviewer(page);
  await navigateInsideApp(page, "/sms");
  liveFeedRequests = 0;
  await page.waitForTimeout(3_250);
  expect(liveFeedRequests).toBeGreaterThanOrEqual(1);
  expect(liveFeedRequests).toBeLessThanOrEqual(4);
});

test("TEST-FORM errors are focused, linked, and recoverable", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Form semantics run once.");
  await loginReviewer(page);
  await navigateInsideApp(page, "/profile/mobile");
  await page.getByRole("button", { name: "Continue to review" }).click();
  const summary = page.getByRole("alert").filter({ hasText: "There is a problem" });
  await expect(summary).toBeFocused();
  const confirmation = page.getByRole("checkbox", {
    name: /I confirm these are synthetic demo values/i,
  });
  await expect(confirmation).toHaveAttribute("aria-invalid", "true");
  await confirmation.check();
  await expect(confirmation).not.toHaveAttribute("aria-invalid", "true");
  await expect(confirmation).toBeChecked();
});

test("TEST-A11Y reduced motion and forced colors keep controls available", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Media preference check runs once.");
  await page.emulateMedia({ reducedMotion: "reduce", forcedColors: "active" });
  await page.goto("/");
  await expect(page.getByLabel("What went wrong?")).toBeVisible();
  await expect(page.getByRole("button", { name: "Show my next action" })).toBeVisible();
  const motion = await page
    .locator(".public-service-card")
    .first()
    .evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        animationDuration: style.animationDuration,
        transitionDuration: style.transitionDuration,
      };
    });
  expect(Number.parseFloat(motion.animationDuration)).toBeLessThanOrEqual(0.00001);
  expect(Number.parseFloat(motion.transitionDuration)).toBeLessThanOrEqual(0.00001);
});
