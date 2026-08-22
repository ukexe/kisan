import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { loginReviewer, startSmsSession } from "./helpers";

async function expectNoSeriousViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(
    (violation) => violation.impact === "critical" || violation.impact === "serious",
  );
  expect(
    serious.map((violation) => ({
      id: violation.id,
      targets: violation.nodes.map((node) => node.target.join(" ")),
    })),
  ).toEqual([]);
}

for (const route of ["/", "/login"] as const) {
  test(`TEST-A11Y ${route} has no serious accessibility violations`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator("main h1")).toBeVisible({ timeout: 45_000 });
    await expectNoSeriousViolations(page);
  });
}

test("TEST-A11Y diagnosed recovery state has no serious violations", async ({ page }) => {
  await loginReviewer(page);
  await startSmsSession(page);
  const input = page.getByLabel("Type a message");
  await input.fill("PM Kisan ka paisa nahi aaya");
  await page.getByRole("button", { name: "Send synthetic SMS" }).click();
  await expect(
    page.getByRole("heading", { name: "We found 2 things that need action" }),
  ).toBeVisible({
    timeout: 90_000,
  });
  await expectNoSeriousViolations(page);
});
