import { expect, test } from "@playwright/test";
import { loginReviewer, navigateInsideApp, startSmsSession } from "./helpers";

const TEST_API_ERROR = {
  error: {
    code: "KS_ERR_E2E_STATE",
    message: "Synthetic E2E state failure.",
    safeUserMessage: "Synthetic data is unavailable for this state test.",
  },
};

test("TEST-STATES lazy routes expose labelled loading", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Lazy loading probe runs once.");
  await page.route("**/assets/AboutSafety-*.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1_200));
    await route.continue();
  });
  const navigation = page.goto("/about-safety");
  await expect(
    page.getByRole("heading", { level: 1, name: "Loading Kisan Sahayak…" }),
  ).toBeVisible();
  await navigation;
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Privacy|Safety/i);
});

test("TEST-STATES lazy chunk failure has route-level recovery", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Lazy failure probe runs once.");
  await page.route("**/assets/AboutSafety-*.js", (route) => route.abort("failed"));
  await page.goto("/about-safety");
  const fallback = page.getByRole("heading", {
    level: 1,
    name: "This page could not be displayed.",
  });
  await expect(fallback).toBeVisible();
  await expect(fallback).toBeFocused();
  await expect(page.getByRole("button", { name: "Reload page" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Return home" })).toBeVisible();
  await expect(page.locator(".app-error-boundary")).not.toContainText(
    /TypeError|stack|Authorization|Bearer/i,
  );
});

test("TEST-STATES public validation, no-result, and success remain distinct", async ({ page }) => {
  await page.goto("/");
  const input = page.getByLabel("What went wrong?");
  await input.fill("");
  await page.getByRole("button", { name: "Show my next action" }).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("alert")).toContainText(/Describe one PM-KISAN task or problem/i);

  await input.fill("unmatched fictional request phrase");
  await page.getByRole("button", { name: "Show my next action" }).click();
  await expect(page.getByRole("heading", { name: "We need a little more context" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Browse guided Help" })).toBeVisible();

  await input.fill("PM Kisan ka paisa nahi aaya");
  await page.getByRole("button", { name: "Show my next action" }).click();
  await expect(page.getByRole("heading", { name: "Payment not received" })).toBeVisible();
  await expect(page.getByText("Synthetic example—not your record.")).toBeVisible();
});

test("TEST-STATES public sensitive-looking input is blocked without echo", async ({ page }) => {
  await page.goto("/");
  const sensitiveValue = "Aadhaar 123456789012";
  const input = page.getByLabel("What went wrong?");
  await input.fill(sensitiveValue);
  await page.getByRole("button", { name: "Show my next action" }).click();
  await expect
    .soft(input, "Sensitive-looking public input should be cleared")
    .toHaveValue("", { timeout: 5_000 });
  await expect
    .soft(page.getByRole("alert"), "Sensitive-looking public input needs a focused safety alert")
    .toContainText(/personal|identity|sensitive|do not enter/i, { timeout: 5_000 });
  await expect(page.locator(".public-trial-result")).not.toContainText(sensitiveValue);
});

test("TEST-STATES citizen loading error retries the same catalog load", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Network state probes run once.");
  let failGeography = true;
  await page.route("**/v1/citizen/geography", async (route) => {
    if (failGeography) {
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify(TEST_API_ERROR),
      });
      return;
    }
    await route.continue();
  });

  await loginReviewer(page);
  await expect(
    page.getByRole("heading", { level: 1, name: "We could not load your synthetic account" }),
  ).toBeVisible();
  await expect(page.getByRole("alert").first()).toContainText(/Synthetic E2E state failure/i);

  failGeography = false;
  await page.getByRole("button", { name: "Try loading my demo again" }).click();
  await expect(page.locator("#home-title")).toBeVisible({ timeout: 45_000 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
});

test("TEST-STATES empty Coverage catalog is explicit and recoverable", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Empty catalog probe runs once.");
  await page.route("**/v1/citizen/geography", async (route) => {
    const response = await route.fetch();
    const payload = (await response.json()) as {
      result: { states: unknown[] };
    };
    payload.result.states = [];
    await route.fulfill({ response, json: payload });
  });
  await loginReviewer(page);
  await navigateInsideApp(page, "/beneficiaries");
  await expect(
    page.getByRole("heading", { name: "No fictional coverage areas are available" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Retry data load" })).toBeVisible();
});

test("TEST-STATES Coverage root explains one-item comparison", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Comparison state runs once.");
  await loginReviewer(page);
  await navigateInsideApp(page, "/beneficiaries");
  await page.getByLabel("Compare sibling places").check();
  await page.getByRole("button", { name: /^Add .* to comparison$/ }).click();
  await expect(page.getByText(/at least two|needs two|add one more sibling/i)).toBeVisible({
    timeout: 5_000,
  });
});

test("TEST-STATES invalid dynamic routes never expose the previous recovery case", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Invalid-route states run once.");
  await loginReviewer(page);
  await startSmsSession(page);
  await navigateInsideApp(page, "/case/NOT-A-REAL-SYNTHETIC-CASE");
  await expect(
    page.getByRole("heading", { level: 1, name: "The recovery case could not be loaded" }),
  ).toBeVisible();
  await expect(page.getByText(/Requested alias: NOT-A-REAL-SYNTHETIC-CASE/)).toBeVisible();
  await expect(page.locator(".recovery-plan")).toHaveCount(0);

  await navigateInsideApp(page, "/profile/not-a-correction");
  await expect(
    page.getByRole("heading", { name: "Choose the detail you want to fix" }),
  ).toBeVisible();
  await navigateInsideApp(page, "/manage/not-a-service");
  await expect(
    page.getByRole("heading", { name: "That manage-benefit service is not available" }),
  ).toBeVisible();

  await page.goto("/route-that-does-not-exist");
  await expect(
    page.getByRole("heading", { level: 1, name: "We could not find that service page." }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Tell us what you need" })).toBeVisible();
});

test("TEST-STATES operation retry reuses the created correction request", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Operation retry runs once.");
  let failTransition = true;
  let createRequests = 0;
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (request.method() === "POST" && url.pathname === "/v1/citizen/service-requests") {
      createRequests += 1;
    }
  });
  await loginReviewer(page);
  await navigateInsideApp(page, "/profile/mobile");
  await page.getByRole("checkbox", { name: /I confirm these are synthetic demo values/i }).check();
  await page.getByRole("button", { name: "Continue to review" }).click();
  await page.route("**/v1/citizen/service-requests/*/transition", async (route) => {
    if (failTransition) {
      failTransition = false;
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify(TEST_API_ERROR),
      });
      return;
    }
    await route.continue();
  });

  await page.getByRole("button", { name: /Check the synthetic values/i }).click();
  const error = page.getByRole("alert").filter({ hasText: "Synthetic checks did not finish" });
  await expect(error).toBeVisible();
  await expect(error).toBeFocused();
  await expect(error).toContainText(/same request/i);
  await page.getByRole("button", { name: /Retry synthetic checks and show results/i }).click();
  await expect(
    page.getByRole("heading", { name: "The demo fields passed synthetic checks" }),
  ).toBeVisible({ timeout: 45_000 });
  expect(createRequests).toBe(1);

  await page.getByRole("button", { name: /Save this correction in the demo/i }).click();
  await expect(page.getByRole("heading", { name: "Request saved in the demo" })).toBeVisible({
    timeout: 45_000,
  });
  await expect(page.getByText("Not filed in prototype", { exact: true })).toBeVisible();
});

test("TEST-STATES failed SMS retains text, then stop and restart recover", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "SMS error states run once.");
  await loginReviewer(page);
  await startSmsSession(page);
  let remainingAutomaticFailures = 2;
  let interceptedSends = 0;
  await page.route("**/v1/sms/inbound**", async (route) => {
    interceptedSends += 1;
    if (remainingAutomaticFailures > 0) {
      remainingAutomaticFailures -= 1;
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify(TEST_API_ERROR),
      });
      return;
    }
    await route.continue();
  });
  const input = page.getByLabel("Type a message");
  const message = "PM Kisan ka paisa nahi aaya";
  await input.fill(message);
  await page.getByRole("button", { name: "Send synthetic message" }).click();
  await expect.poll(() => interceptedSends).toBe(2);
  await expect(
    page.getByRole("alert").filter({ hasText: "Message not sent. Your text is still here." }),
  ).toBeVisible();
  await expect(input).toHaveValue(message);

  await page.getByRole("button", { name: "Send synthetic message" }).click();
  await expect(input).toHaveValue("");
  await expect(
    page.getByRole("heading", { name: "We found 2 things that need action" }),
  ).toBeVisible({
    timeout: 90_000,
  });

  await input.fill("STOP");
  await page.getByRole("button", { name: "Send synthetic message" }).click();
  await expect(
    page.getByRole("heading", { name: /Messages stopped|Messages band hain/ }),
  ).toBeVisible({
    timeout: 90_000,
  });
  await expect(input).toBeDisabled();
  await page.getByRole("button", { name: "Restart SMS help" }).click();
  await expect(
    page.getByRole("heading", {
      name: /Read the demo boundary|Reply YES to continue|Continue ke liye YES/i,
    }),
  ).toBeVisible({ timeout: 90_000 });
});

test("TEST-STATES recovery without a case offers safe entry routes", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Recovery empty state runs once.");
  await loginReviewer(page);
  await navigateInsideApp(page, "/recovery");
  await expect(
    page.getByRole("heading", { level: 1, name: "Start with a payment message" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Start with a message" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open Payment Centre" })).toBeVisible();
  await expect(page.locator(".recovery-plan")).toHaveCount(0);
});
