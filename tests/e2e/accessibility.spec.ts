import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { loginReviewer, navigateInsideApp, startSmsSession } from "./helpers";

async function expectNoViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  expect
    .soft(
      results.violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        targets: violation.nodes.map((node) => node.target.join(" ")),
      })),
      `Accessibility violations at ${new URL(page.url()).pathname}`,
    )
    .toEqual([]);
}

for (const route of ["/", "/login"] as const) {
  test(`TEST-A11Y ${route} has no automated accessibility violations`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator("main h1")).toBeVisible({ timeout: 45_000 });
    await expectNoViolations(page);
  });
}

test("TEST-A11Y diagnosed recovery state has no automated violations", async ({ page }) => {
  await loginReviewer(page);
  await startSmsSession(page);
  const input = page.getByLabel("Type a message");
  await input.fill("PM Kisan ka paisa nahi aaya");
  await page.getByRole("button", { name: "Send synthetic message" }).click();
  await expect(
    page.getByRole("heading", { name: "We found 2 things that need action" }),
  ).toBeVisible({
    timeout: 90_000,
  });
  await expectNoViolations(page);
});

test("TEST-A11Y every consumer route family has a clean accessibility tree", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Route-wide axe matrix runs once.");
  test.setTimeout(300_000);
  await loginReviewer(page);
  const routes = [
    "/app",
    "/payments",
    "/services",
    "/profile",
    "/profile/mobile",
    "/registration",
    "/registration/status",
    "/grievances",
    "/beneficiaries",
    "/ekyc",
    "/help",
    "/help/contacts",
    "/resources",
    "/resources/pm-kmy",
    "/manage",
    "/manage/refund",
    "/manage/revocation-status",
    "/sms",
    "/conversation",
    "/recovery",
  ] as const;

  for (const route of routes) {
    await navigateInsideApp(page, route);
    await expect(page.locator("#app-main-content h1")).toHaveCount(1);
    await expectNoViolations(page);
  }
});

test("TEST-A11Y Coverage Explorer is list-first and keyboard named", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Coverage semantics run once.");
  await loginReviewer(page);
  await navigateInsideApp(page, "/beneficiaries");
  await expect(page.getByRole("navigation", { name: "Selected fictional location" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Map$/i })).toHaveCount(0);
  const explore = page.getByRole("link", { name: /^Explore / }).first();
  await explore.focus();
  await expect(explore).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("link", { name: "Up one level" })).toBeVisible();
  await page.getByLabel("Compare sibling places").check();
  const compare = page.getByRole("button", { name: /^Add .* to comparison$/ }).first();
  await compare.focus();
  await expect(compare).toBeFocused();
  await expectNoViolations(page);
});
