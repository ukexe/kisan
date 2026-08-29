import { expect, test } from "@playwright/test";
import { loginReviewer, navigateInsideApp } from "./helpers";

test("TEST-PERF public page stays within consumer performance budgets", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Performance budget runs once.");
  await page.addInitScript(() => {
    const vitals = { lcp: 0, cls: 0, inp: 0, totalBlockingTime: 0, maxLongTask: 0 };
    Object.defineProperty(window, "__ksVitals", { value: vitals, writable: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const candidate = entry as PerformanceEntry & { renderTime?: number; loadTime?: number };
        vitals.lcp = Math.max(vitals.lcp, candidate.renderTime ?? candidate.loadTime ?? 0);
      }
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { value?: number; hadRecentInput?: boolean };
        if (!shift.hadRecentInput) {
          vitals.cls += shift.value ?? 0;
        }
      }
    }).observe({ type: "layout-shift", buffered: true });
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          vitals.inp = Math.max(vitals.inp, entry.duration);
        }
      }).observe({
        type: "event",
        buffered: true,
        durationThreshold: 16,
      } as PerformanceObserverInit);
    } catch {
      // Older browsers may not expose Event Timing; the assertion accepts zero.
    }
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          vitals.maxLongTask = Math.max(vitals.maxLongTask, entry.duration);
          vitals.totalBlockingTime += Math.max(0, entry.duration - 50);
        }
      }).observe({ type: "longtask", buffered: true });
    } catch {
      // Long Task Timing is not exposed in every browser build.
    }
  });

  const samples: Array<{
    fcp: number;
    lcp: number;
    cls: number;
    inp: number;
    totalBlockingTime: number;
    maxLongTask: number;
    ttfb: number;
    cssBytes: number;
    jsBytes: number;
  }> = [];
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByRole("button", { name: "Bare status" }).click();
    await page.waitForTimeout(750);
    samples.push(
      await page.evaluate(() => {
        const vitals = (
          window as typeof window & {
            __ksVitals: {
              lcp: number;
              cls: number;
              inp: number;
              totalBlockingTime: number;
              maxLongTask: number;
            };
          }
        ).__ksVitals;
        const navigation = performance.getEntriesByType("navigation")[0] as
          | PerformanceNavigationTiming
          | undefined;
        const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
        return {
          ...vitals,
          fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0,
          ttfb: navigation?.responseStart ?? 0,
          cssBytes: resources
            .filter((entry) => entry.name.endsWith(".css"))
            .reduce((total, entry) => total + entry.decodedBodySize, 0),
          jsBytes: resources
            .filter((entry) => entry.name.endsWith(".js"))
            .reduce((total, entry) => total + entry.decodedBodySize, 0),
        };
      }),
    );
  }
  const medianFcp = [...samples].sort((left, right) => left.fcp - right.fcp)[1]?.fcp ?? Infinity;
  const medianLcp = [...samples].sort((left, right) => left.lcp - right.lcp)[1]?.lcp ?? Infinity;
  const maxCls = Math.max(...samples.map((sample) => sample.cls));
  const medianInp = [...samples].sort((left, right) => left.inp - right.inp)[1]?.inp ?? Infinity;
  const medianTbt =
    [...samples].sort((left, right) => left.totalBlockingTime - right.totalBlockingTime)[1]
      ?.totalBlockingTime ?? Infinity;
  const maxLongTask = Math.max(...samples.map((sample) => sample.maxLongTask));
  const medianTtfb =
    [...samples].sort((left, right) => left.ttfb - right.ttfb)[1]?.ttfb ?? Infinity;
  const maxCssBytes = Math.max(...samples.map((sample) => sample.cssBytes));
  const maxJsBytes = Math.max(...samples.map((sample) => sample.jsBytes));
  console.info("Kisan Sahayak performance samples", {
    samples,
    medianFcp,
    medianLcp,
    maxCls,
    medianInp,
    medianTbt,
    maxLongTask,
    medianTtfb,
    maxCssBytes,
    maxJsBytes,
  });
  expect.soft(medianFcp, "Median FCP").toBeLessThan(1_800);
  expect.soft(medianLcp, "Median LCP").toBeLessThan(2_500);
  expect.soft(maxCls, "Maximum CLS").toBeLessThanOrEqual(0.02);
  expect.soft(medianInp, "Median INP").toBeLessThan(200);
  expect.soft(medianTbt, "Median TBT").toBeLessThanOrEqual(200);
  expect.soft(maxLongTask, "Longest main-thread task").toBeLessThanOrEqual(50);
  expect.soft(medianTtfb, "Median TTFB").toBeLessThan(800);
  expect.soft(maxCssBytes, "Decoded CSS bytes").toBeLessThan(180_000);
  expect.soft(maxJsBytes, "Decoded JavaScript bytes").toBeLessThan(600_000);
});

test("TEST-PERF frozen live-feed cadence is recorded without focus theft", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Polling budget runs once.");
  const requests: number[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/v1/sms/live-feed")) {
      requests.push(Date.now());
    }
  });
  await page.goto("/");
  const input = page.getByLabel("What went wrong?");
  await input.focus();
  await page.waitForTimeout(6_500);
  await expect(input).toBeFocused();
  const feedEntries = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .filter((entry) => entry.name.includes("/v1/sms/live-feed"))
      .map((entry) => {
        const resource = entry as PerformanceResourceTiming;
        return {
          transferSize: resource.transferSize,
          decodedBodySize: resource.decodedBodySize,
        };
      }),
  );
  console.info("Frozen live-feed polling cost", {
    requestCount: requests.length,
    intervalsMs: requests.slice(1).map((time, index) => time - (requests[index] ?? time)),
    transferBytes: feedEntries.reduce((total, entry) => total + entry.transferSize, 0),
    decodedBytes: feedEntries.reduce((total, entry) => total + entry.decodedBodySize, 0),
  });
  expect(requests.length).toBeGreaterThanOrEqual(3);
  expect(requests.length).toBeLessThanOrEqual(6);
});

test("TEST-PERF Coverage Explorer loads no map chunk", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Route chunk budget runs once.");
  const scripts = new Set<string>();
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") {
      scripts.add(new URL(response.url()).pathname);
    }
  });
  await loginReviewer(page);
  await navigateInsideApp(page, "/beneficiaries");
  await expect(
    page.getByRole("heading", { level: 1, name: "Explore synthetic beneficiary coverage" }),
  ).toBeVisible();
  expect(
    [...scripts].filter((path) => /SyntheticGeographyMap|beneficiary-map|map-chunk/i.test(path)),
  ).toEqual([]);
  await expect(page.locator(".map-country-silhouette")).toHaveCount(0);
});
