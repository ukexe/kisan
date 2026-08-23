import { expect, test } from "@playwright/test";

test("TEST-PERF public page stays within consumer performance budgets", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Performance budget runs once.");
  await page.addInitScript(() => {
    const vitals = { lcp: 0, cls: 0, inp: 0 };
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
  });

  const samples: Array<{ lcp: number; cls: number; inp: number; ttfb: number }> = [];
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByRole("link", { name: "How it works" }).first().click();
    await page.waitForTimeout(750);
    samples.push(
      await page.evaluate(() => {
        const vitals = (
          window as typeof window & {
            __ksVitals: { lcp: number; cls: number; inp: number };
          }
        ).__ksVitals;
        const navigation = performance.getEntriesByType("navigation")[0] as
          | PerformanceNavigationTiming
          | undefined;
        return { ...vitals, ttfb: navigation?.responseStart ?? 0 };
      }),
    );
  }
  const medianLcp = [...samples].sort((left, right) => left.lcp - right.lcp)[1]?.lcp ?? Infinity;
  const maxCls = Math.max(...samples.map((sample) => sample.cls));
  const medianInp = [...samples].sort((left, right) => left.inp - right.inp)[1]?.inp ?? Infinity;
  console.info("Kisan Sahayak performance samples", { samples, medianLcp, maxCls, medianInp });
  expect(medianLcp).toBeLessThan(2_500);
  expect(maxCls).toBeLessThan(0.1);
  expect(medianInp).toBeLessThan(200);
});
