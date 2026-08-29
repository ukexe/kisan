import { expect, type Locator, type Page } from "@playwright/test";

export type UiLanguage = "en" | "hi" | "hi-Latn";
export type UiTheme = "light" | "system" | "dark";

const INTENTIONAL_OVERFLOW_SELECTORS = [
  ".sr-only",
  ".message-log",
  ".live-conversation",
  ".recovery-packet__document",
] as const;

export async function loginReviewer(page: Page): Promise<void> {
  await page.goto("/login");
  await expect(
    page.getByRole("heading", { name: /Open the synthetic citizen demo/i }),
  ).toBeVisible();
  await page.getByLabel("Username").fill("reviewer@kisansahayak.demo");
  await page.getByLabel("Password").fill("KISAN-DEMO-2026");
  await page.getByRole("button", { name: /Open my synthetic demo/i }).click();
  await expect(page).toHaveURL(/\/app$/);
  await expect(page.getByRole("main").getByRole("heading", { level: 1 }).first()).toBeVisible({
    timeout: 45_000,
  });
}

export async function startSmsSession(page: Page): Promise<void> {
  const menu = page.getByRole("button", { name: "Open application navigation" });
  if (await menu.isVisible()) {
    await menu.click();
  }
  await page.getByRole("link", { name: "SMS access", exact: true }).click();
  await page.getByRole("link", { name: /Open the guided message-to-recovery journey/i }).click();
  await expect(page).toHaveURL(/\/conversation$/);
  const start = page.getByRole("button", { name: /Start synthetic messages/i });
  await expect(start).toBeVisible();
  await start.click();
  await expect(page.getByLabel("Type a message")).toBeEnabled();
}

export async function navigateInsideApp(page: Page, route: string): Promise<void> {
  await page.evaluate((nextRoute) => {
    window.history.pushState({}, "", nextRoute);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, route);
  await expect
    .poll(() => {
      const current = new URL(page.url());
      return `${current.pathname}${current.search}${current.hash}`;
    })
    .toBe(route);
  await expect(
    page.locator("#app-main-content").getByRole("heading", { level: 1 }).first(),
  ).toBeVisible({ timeout: 45_000 });
}

export async function setUiLanguage(page: Page, language: UiLanguage): Promise<void> {
  const optionNames: Record<UiLanguage, string> = {
    en: "English",
    hi: "हिन्दी",
    "hi-Latn": "Hinglish",
  };
  const trigger = page.getByRole("button", { name: /^Language / }).first();
  await expect(trigger).toBeVisible();
  await trigger.click();
  await page.getByRole("option", { name: optionNames[language], exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", language);
  await expect(page.locator("html")).toHaveAttribute("data-language", language);
}

export async function setUiTheme(page: Page, theme: UiTheme): Promise<void> {
  const name =
    theme === "system"
      ? /^System theme, currently (?:light|dark)$/
      : new RegExp(`^${theme[0]?.toUpperCase()}${theme.slice(1)} theme$`);
  const control = page.getByRole("button", { name }).first();
  await expect(control).toBeVisible();
  await control.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme-preference", theme);
  await expect(control).toHaveAttribute("aria-pressed", "true");
}

export async function expectNoUnexpectedOverflow(
  page: Page,
  allowedSelectors: readonly string[] = [],
): Promise<void> {
  const report = await page.evaluate(
    ({ allowed }) => {
      const tolerance = 1;
      const viewportWidth = document.documentElement.clientWidth;
      const rootStyles = [document.documentElement, document.body, document.getElementById("root")]
        .filter((element): element is HTMLElement => Boolean(element))
        .map((element) => ({
          element:
            element === document.documentElement
              ? "html"
              : element === document.body
                ? "body"
                : "#root",
          overflowX: getComputedStyle(element).overflowX,
        }))
        .filter(({ overflowX }) => overflowX === "hidden" || overflowX === "clip");
      const selector = [
        "main",
        "header",
        "footer",
        "nav",
        "section",
        "article",
        "form",
        "fieldset",
        "h1",
        "h2",
        "h3",
        "h4",
        "p",
        "li",
        "dt",
        "dd",
        "label",
        "button",
        "a",
        "summary",
        "input",
        "select",
        "textarea",
        "[role='status']",
        "[role='alert']",
        ".label-chip",
        ".status-badge",
      ].join(",");
      const pathFor = (element: Element) => {
        if (element.id) return `#${element.id}`;
        const classes = [...element.classList].slice(0, 3);
        return `${element.tagName.toLowerCase()}${classes.map((name) => `.${name}`).join("")}`;
      };
      const isAllowed = (element: Element) =>
        allowed.some((candidate) => {
          try {
            return Boolean(element.closest(candidate));
          } catch {
            return false;
          }
        });
      const isVisible = (element: HTMLElement) => {
        const style = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return (
          style.display !== "none" &&
          style.visibility !== "hidden" &&
          Number.parseFloat(style.opacity || "1") > 0 &&
          rect.width > 0 &&
          rect.height > 0 &&
          !element.closest("[hidden],[inert]")
        );
      };
      const outOfBounds: Array<{ element: string; left: number; right: number }> = [];
      for (const element of document.querySelectorAll<HTMLElement>(selector)) {
        if (!isVisible(element) || isAllowed(element)) continue;
        const rect = element.getBoundingClientRect();
        if (rect.left < -tolerance || rect.right > viewportWidth + tolerance) {
          outOfBounds.push({
            element: pathFor(element),
            left: Number(rect.left.toFixed(2)),
            right: Number(rect.right.toFixed(2)),
          });
        }
      }
      return {
        documentOverflow:
          document.documentElement.scrollWidth - document.documentElement.clientWidth,
        rootMasks: rootStyles,
        outOfBounds,
      };
    },
    { allowed: [...INTENTIONAL_OVERFLOW_SELECTORS, ...allowedSelectors] },
  );

  expect(report.rootMasks, "Root layout must not hide or clip horizontal overflow").toEqual([]);
  expect(
    report.documentOverflow,
    `Document overflowed horizontally by ${report.documentOverflow}px`,
  ).toBeLessThanOrEqual(1);
  expect(report.outOfBounds, "Visible semantic elements must stay inside the viewport").toEqual([]);
}

export async function expectNoClippedText(
  page: Page,
  allowedSelectors: readonly string[] = [],
): Promise<void> {
  const clipped = await page.evaluate(
    ({ allowed }) => {
      const selector = [
        "h1",
        "h2",
        "h3",
        "h4",
        "p",
        "li",
        "dt",
        "dd",
        "label",
        "button",
        "a",
        "summary",
        "output",
        "[role='status']",
        "[role='alert']",
        ".label-chip",
        ".status-badge",
      ].join(",");
      const pathFor = (element: Element) => {
        if (element.id) return `#${element.id}`;
        const classes = [...element.classList].slice(0, 3);
        return `${element.tagName.toLowerCase()}${classes.map((name) => `.${name}`).join("")}`;
      };
      const isAllowed = (element: Element) =>
        allowed.some((candidate) => {
          try {
            return Boolean(element.closest(candidate));
          } catch {
            return false;
          }
        });
      return [...document.querySelectorAll<HTMLElement>(selector)]
        .filter((element) => {
          if (
            !element.textContent?.trim() ||
            isAllowed(element) ||
            element.closest("[hidden],[inert]")
          ) {
            return false;
          }
          const style = getComputedStyle(element);
          const rect = element.getBoundingClientRect();
          if (
            style.display === "none" ||
            style.visibility === "hidden" ||
            rect.width === 0 ||
            rect.height === 0
          ) {
            return false;
          }
          const clipsX =
            (style.overflowX === "hidden" || style.overflowX === "clip") &&
            element.scrollWidth > element.clientWidth + 1;
          const clipsY =
            (style.overflowY === "hidden" || style.overflowY === "clip") &&
            element.scrollHeight > element.clientHeight + 1;
          const lineClamped =
            style.getPropertyValue("-webkit-line-clamp") !== "" &&
            style.getPropertyValue("-webkit-line-clamp") !== "none";
          const ellipsized = style.textOverflow === "ellipsis";
          return clipsX || clipsY || lineClamped || ellipsized;
        })
        .map((element) => ({
          element: pathFor(element),
          client: `${element.clientWidth}x${element.clientHeight}`,
          scroll: `${element.scrollWidth}x${element.scrollHeight}`,
        }));
    },
    { allowed: [...INTENTIONAL_OVERFLOW_SELECTORS, ...allowedSelectors] },
  );
  expect(clipped, "Visible text must not be clipped, clamped, or ellipsized").toEqual([]);
}

export async function expectNotCoveredByFixedUi(locator: Locator): Promise<void> {
  await expect(locator).toBeVisible();
  await expect(async () => {
    await locator.scrollIntoViewIfNeeded();
  }).toPass({ timeout: 5_000 });
  const report = await locator.evaluate((element) => {
    const target = element as HTMLElement;
    const rect = target.getBoundingClientRect();
    const overlaps = [
      ...document.querySelectorAll<HTMLElement>(
        ".mobile-bottom-nav, .app-topbar, .error-toast, .ui-toast-region",
      ),
    ]
      .filter((layer) => {
        if (layer === target || layer.contains(target) || target.contains(layer)) return false;
        const style = getComputedStyle(layer);
        const layerRect = layer.getBoundingClientRect();
        if (
          style.display === "none" ||
          style.visibility === "hidden" ||
          layerRect.width === 0 ||
          layerRect.height === 0
        ) {
          return false;
        }
        return !(
          rect.right <= layerRect.left ||
          rect.left >= layerRect.right ||
          rect.bottom <= layerRect.top ||
          rect.top >= layerRect.bottom
        );
      })
      .map((layer) => ({
        layer: layer.className,
        target: {
          top: Number(rect.top.toFixed(2)),
          bottom: Number(rect.bottom.toFixed(2)),
        },
        fixed: {
          top: Number(layer.getBoundingClientRect().top.toFixed(2)),
          bottom: Number(layer.getBoundingClientRect().bottom.toFixed(2)),
        },
      }));
    return {
      inViewport:
        rect.top >= -1 &&
        rect.left >= -1 &&
        rect.bottom <= document.documentElement.clientHeight + 1 &&
        rect.right <= document.documentElement.clientWidth + 1,
      overlaps,
    };
  });
  expect(report.inViewport, "Target must be fully visible in the viewport").toBe(true);
  expect(report.overlaps, "Target must clear fixed and sticky application UI").toEqual([]);
}

export async function expectVisibleFocus(locator: Locator): Promise<void> {
  await expect(locator).toBeVisible();
  await locator.scrollIntoViewIfNeeded();
  await locator.focus();
  await expect(locator).toBeFocused();
  const focus = await locator.evaluate((element) => {
    const style = getComputedStyle(element);
    const outlineWidth = Number.parseFloat(style.outlineWidth);
    return {
      outlineVisible: style.outlineStyle !== "none" && outlineWidth >= 2,
      hasFocusShadow: style.boxShadow !== "none",
    };
  });
  expect(
    focus.outlineVisible || focus.hasFocusShadow,
    "Focused control must have a visible outline or focus halo",
  ).toBe(true);
  await expectNotCoveredByFixedUi(locator);
}
