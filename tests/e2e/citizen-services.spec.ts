import { expect, test } from "@playwright/test";
import { loginReviewer, navigateInsideApp, setUiLanguage, setUiTheme } from "./helpers";

test("TEST-CITIZEN registration and source-dated help are functional", async ({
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
  await page.getByRole("button", { name: /Next: State and land/i }).click();
  await expect(page.getByText("Step 2 of 5", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Next: Contact and consent/i }).click();
  await page
    .getByRole("checkbox", { name: /I consent to this synthetic demo registration/i })
    .check();
  await page.getByRole("button", { name: "Continue to review" }).click();
  await expect(page.getByRole("heading", { name: "Check the registration details" })).toBeVisible();

  await page.getByRole("link", { name: "All services" }).click();
  await page.getByRole("link", { name: "Help" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Find a clear, sourced answer" }),
  ).toBeVisible();
  await expect(page.locator("summary").filter({ hasText: /Explain ekyc/i })).toBeVisible();
});

test("TEST-COVERAGE hierarchy, search, comparison, suppression, and no-map contract", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Coverage matrix runs once.");
  test.setTimeout(180_000);
  await loginReviewer(page);
  await navigateInsideApp(page, "/services");
  await page.getByRole("link", { name: /Explore coverage by village/ }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Explore synthetic beneficiary coverage" }),
  ).toBeVisible();

  await expect(page.getByRole("heading", { name: "Available fictional States" })).toBeVisible();
  await expect(page.locator(".coverage-result-count")).toHaveText("1 place");
  await expect(page.getByRole("button", { name: /^Map$/i })).toHaveCount(0);
  await expect(page.locator(".map-country-silhouette")).toHaveCount(0);
  await expect(page.locator('svg[aria-labelledby*="synthetic-map-title"]')).toHaveCount(0);

  const search = page.getByLabel("Find an available fictional State");
  await search.fill("River");
  await expect(page.locator(".coverage-result-count")).toHaveText("1 place");
  await search.fill("not-a-fictional-place");
  await expect(
    page.getByRole("heading", { name: /No place matches “not-a-fictional-place”/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).click();

  await page.getByRole("link", { name: /Explore Riverland \(fictional\)/ }).click();
  await expect(
    page.getByRole("heading", { name: "Places inside Riverland (fictional)" }),
  ).toBeVisible();
  await expect(page.locator(".coverage-result-count")).toHaveText("2 places");

  await page.getByLabel("Compare sibling places").check();
  const comparisonCandidates = page
    .locator(".coverage-list")
    .getByRole("button", { name: /^Add .* to comparison$/ });
  await comparisonCandidates.first().click();
  await comparisonCandidates.first().click();
  const comparison = page.locator(".coverage-comparison");
  await expect(comparison.getByRole("heading", { name: "Sibling aggregate counts" })).toBeVisible();
  await expect(comparison.locator("li")).toHaveCount(2);
  await expect(comparison.locator(".coverage-comparison__track")).toHaveCount(2);
  await expect(comparison.getByRole("button", { name: /^Remove .* from comparison$/ })).toHaveCount(
    2,
  );
  await expect(page).toHaveURL(/compare=SYNTH-DISTRICT-/);
  await page.goBack();
  await expect(page.locator(".coverage-comparison li")).toHaveCount(1);
  await page.goForward();
  await expect(page.locator(".coverage-comparison li")).toHaveCount(2);

  await page.getByLabel("Count to show").selectOption("serviceRequests");
  await expect(page.locator(".coverage-list__value strong")).toHaveText([
    "Suppressed",
    "Suppressed",
  ]);
  await expect(
    page.getByText("Suppressed — this demo hides small aggregate cells").first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear comparison" }).click();

  for (const level of ["District", "Sub-District", "Block", "Village"] as const) {
    await expect(page.locator(".coverage-list .eyebrow").first()).toHaveText(level);
    await page
      .getByRole("link", { name: /^Explore / })
      .first()
      .click();
  }
  await expect(page.getByRole("heading", { name: "End of the available hierarchy" })).toBeVisible();
  await expect(page.getByText(/No person rows, names, IDs, or map pins exist/i)).toBeVisible();
  await page.getByRole("link", { name: "Up one level" }).first().click();
  await expect(page.locator(".coverage-list .eyebrow").first()).toHaveText("Village");
});

test("TEST-CITIZEN consequential refund flow creates a demo-only receipt", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Full citizen flow runs once.");
  test.setTimeout(180_000);
  await loginReviewer(page);
  await page.getByRole("link", { name: "Services", exact: true }).first().click();
  await page.getByRole("link", { name: /Refund benefits/ }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Refund ineligible benefits" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "This matches my demo scenario" }).click();
  await page
    .getByRole("checkbox", { name: /I want to record this synthetic refund request/i })
    .check();
  await page.getByRole("checkbox", { name: /I understand no money will move/i }).check();
  await page.getByRole("button", { name: "Continue to review" }).click();
  await page.getByRole("button", { name: /Prepare the synthetic refund action/i }).click();
  await expect(
    page.getByRole("heading", { name: "The synthetic refund request is ready to record" }),
  ).toBeVisible({ timeout: 45_000 });
  await page.getByRole("button", { name: /Record synthetic refund request/i }).click();
  await expect(
    page.getByRole("heading", { name: "Refund request recorded in this demo" }),
  ).toBeVisible({
    timeout: 45_000,
  });
  await expect(page.getByText(/not paid, refunded, settled, or recovered/i)).toBeVisible();
});

test("TEST-CITIZEN dark Hindi mode reflows at 390px", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Viewport matrix runs once.");
  await page.setViewportSize({ width: 390, height: 844 });
  await loginReviewer(page);
  await setUiLanguage(page, "hi");
  await setUiTheme(page, "dark");
  await expect(page.locator("html")).toHaveAttribute("lang", "hi");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("link", { name: "भुगतान", exact: true })).toBeAttached();
  await expect(page.getByText(/हिन्दी सरल-भाषा मोड चालू है/i)).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflow).toBe(false);
});
