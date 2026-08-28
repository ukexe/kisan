import { expect, type Page, test } from "@playwright/test";
import { loginReviewer } from "./helpers";

async function navigateInsideApp(page: Page, route: string) {
  await page.evaluate((nextRoute) => {
    window.history.pushState({}, "", nextRoute);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, route);
  await expect(page).toHaveURL(new RegExp(`${route.replaceAll("/", "\\/")}$`));
  await expect(page.locator("main h1")).toBeVisible();
}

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
  await expect(page.locator("#app-sidebar")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("#app-sidebar")).toBeHidden();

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
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow, `${route} must not scroll horizontally`).toBe(false);
  }
});

test("TEST-ROUTES invalid dynamic services explain the problem", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Invalid-route matrix runs once.");
  await loginReviewer(page);
  await navigateInsideApp(page, "/profile/not-a-correction");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Choose the detail");
  await navigateInsideApp(page, "/manage/not-a-service");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("not available");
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
  await expect(confirmation).toHaveAttribute("aria-invalid", "false");
});

test("TEST-A11Y reduced motion and forced colors keep controls available", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Media preference check runs once.");
  await page.emulateMedia({ reducedMotion: "reduce", forcedColors: "active" });
  await page.goto("/");
  await expect(page.getByLabel("What happened?")).toBeVisible();
  await expect(page.getByRole("button", { name: "Understand my need" })).toBeVisible();
  const motion = await page
    .locator(".portal-service-card")
    .first()
    .evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        animationDuration: style.animationDuration,
        transitionDuration: style.transitionDuration,
      };
    });
  expect(["0.00001s", "1e-05s"]).toContain(motion.animationDuration);
  expect(["0.00001s", "1e-05s"]).toContain(motion.transitionDuration);
});
