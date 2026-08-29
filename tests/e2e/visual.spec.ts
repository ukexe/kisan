import { expect, test } from "@playwright/test";
import { loginReviewer } from "./helpers";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(
    process.env.VISUAL_REGRESSION !== "1" ||
      process.platform !== "win32" ||
      testInfo.project.name !== "desktop-chromium",
    "Set VISUAL_REGRESSION=1 on Windows Chromium to check the tracked visual baselines.",
  );
});

test("TEST-VISUAL public hub, login, mobile, and dark mode", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "Light theme" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "The same service context, through a simple message" }),
  ).toBeVisible();
  await expect(page).toHaveScreenshot("public-hub-light.png", {
    animations: "disabled",
    fullPage: true,
  });

  await page.goto("/login");
  await expect(page.getByLabel("Username")).toHaveValue("");
  await expect(page).toHaveScreenshot("login-light.png", {
    animations: "disabled",
    fullPage: true,
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page).toHaveScreenshot("public-hub-mobile-dark.png", {
    animations: "disabled",
  });
});

test("TEST-VISUAL services, payment, grievance, and beneficiary discovery", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await loginReviewer(page);
  await page.getByRole("button", { name: "Light theme" }).click();

  await page.getByRole("link", { name: "Services", exact: true }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "PM-KISAN services" })).toBeVisible();
  await expect(page).toHaveScreenshot("services-light.png", {
    animations: "disabled",
    fullPage: true,
    mask: [page.locator(".app-sidebar__status")],
    maskColor: "#dfe5e1",
  });

  await page.getByRole("link", { name: "Payments", exact: true }).first().click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Your PM-KISAN payments" }),
  ).toBeVisible();
  await expect(page).toHaveScreenshot("payment-centre-light.png", {
    animations: "disabled",
    fullPage: true,
    mask: [page.locator("time"), page.locator(".app-sidebar__status")],
    maskColor: "#dfe5e1",
  });

  await page.evaluate(() => {
    window.history.pushState({}, "", "/grievances");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await expect(
    page.getByRole("heading", { level: 1, name: "Raise or track a grievance" }),
  ).toBeVisible();
  await expect(page).toHaveScreenshot("grievance-centre-light.png", {
    animations: "disabled",
    fullPage: true,
    mask: [
      page.locator(".app-sidebar__status"),
      page.locator(".grievance-page .portal-detail-list"),
    ],
    maskColor: "#dfe5e1",
  });

  await page.evaluate(() => {
    window.history.pushState({}, "", "/beneficiaries");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await expect(
    page.getByRole("heading", { level: 1, name: "Explore synthetic beneficiary coverage" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /^Map$/i })).toHaveCount(0);
  await expect(page.locator(".map-country-silhouette")).toHaveCount(0);
  await expect(page).toHaveScreenshot("beneficiary-map-light.png", {
    animations: "disabled",
    fullPage: true,
    mask: [page.locator(".app-sidebar__status")],
    maskColor: "#dfe5e1",
  });
});

test("TEST-VISUAL canonical recovery cards", async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 1280, height: 900 });
  await loginReviewer(page);
  await page.getByLabel("How can we help?").fill("PM Kisan ka paisa nahi aaya");
  await page.getByRole("button", { name: "Find my service" }).click();
  await expect(page.getByRole("heading", { name: "2 clear actions" })).toBeVisible({
    timeout: 90_000,
  });
  await expect(page.locator("#embedded-recovery")).toHaveScreenshot("recovery-cards-light.png", {
    animations: "disabled",
    mask: [page.locator("time")],
    maskColor: "#dfe5e1",
  });
});
