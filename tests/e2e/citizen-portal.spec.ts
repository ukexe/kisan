import { expect, test } from "@playwright/test";
import { loginReviewer } from "./helpers";

test("TEST-CITIZEN natural language opens Payment Centre with recovery", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Full citizen flow runs once.");
  test.setTimeout(240_000);
  await loginReviewer(page);
  await page.getByLabel("How can we help?").fill("PM Kisan ka paisa nahi aaya");
  await page.getByRole("button", { name: "Find my service" }).click();
  await expect(page).toHaveURL(/\/payments$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Your PM-KISAN payments" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "2 clear actions" })).toBeVisible({
    timeout: 90_000,
  });
  await expect(
    page.getByRole("heading", { name: "Complete eKYC through an official route" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Verify bank DBT / NPCI mapper" })).toBeVisible();
  await expect(page.getByText(/No real FTO, PFMS, or bank system is checked/i)).toBeVisible();
});

test("TEST-CITIZEN mobile correction creates a never-filed receipt", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Full citizen flow runs once.");
  test.setTimeout(180_000);
  await loginReviewer(page);
  await page
    .getByRole("link", { name: /Update mobile number/ })
    .first()
    .click();
  await expect(page.getByRole("heading", { level: 1, name: "Update mobile number" })).toBeVisible();
  await page.getByRole("checkbox", { name: /I confirm these are synthetic demo values/i }).check();
  await page.getByRole("button", { name: "Continue to review" }).click();
  await page.getByRole("button", { name: /Check the synthetic values/i }).click();
  await expect(
    page.getByRole("heading", { name: "The demo fields passed synthetic checks" }),
  ).toBeVisible({ timeout: 45_000 });
  await page.getByRole("button", { name: /Save this correction in the demo/i }).click();
  await expect(page.getByRole("heading", { name: "Request saved in the demo" })).toBeVisible({
    timeout: 45_000,
  });
  await expect(page.getByText("Not filed in prototype", { exact: true })).toBeVisible();
});

test("TEST-CITIZEN grievance is guided, drafted, and submitted only to demo", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Full citizen flow runs once.");
  test.setTimeout(180_000);
  await loginReviewer(page);
  await page
    .getByRole("link", { name: /Raise or track a grievance/ })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Raise or track a grievance" }),
  ).toBeVisible();
  await page.getByRole("radio", { name: "Yes, the issue remains after a recheck" }).check();
  await page.getByRole("radio", { name: /Payment not received or returned/ }).check();
  await page.getByRole("button", { name: "Build safe draft" }).click();
  await expect(page.getByText("EDITABLE STARTING POINT", { exact: true })).toBeVisible();
  await expect(page.getByText(/Requires your review · not sent or filed/i)).toBeVisible();
  await page
    .getByRole("checkbox", {
      name: /I reviewed this factual demo grievance.*saved only in Kisan Sahayak/i,
    })
    .check();
  await page.getByRole("button", { name: "Continue to review" }).click();
  await page
    .getByRole("button", { name: /Check for a matching request and prepare the demo save/i })
    .click();
  await expect(
    page.getByRole("heading", { name: "The grievance is ready for the demo inbox" }),
  ).toBeVisible({ timeout: 45_000 });
  await page.getByRole("button", { name: /Save grievance to demo inbox/i }).click();
  await expect(page.getByRole("heading", { name: "Grievance saved in this demo" })).toBeVisible({
    timeout: 45_000,
  });
  await expect(page.getByText(/It was not filed with PM-KISAN, CPGRAMS/i)).toBeVisible();
});
