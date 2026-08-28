import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { loginReviewer, startSmsSession } from "./helpers";

async function expectNoViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  expect(
    results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      targets: violation.nodes.map((node) => node.target.join(" ")),
    })),
  ).toEqual([]);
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
    await page.evaluate((nextRoute) => {
      window.history.pushState({}, "", nextRoute);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }, route);
    await expect(page).toHaveURL(new RegExp(`${route.replaceAll("/", "\\/")}$`));
    await expect(page.locator("main h1")).toBeVisible();
    await expectNoViolations(page);
  }
});
