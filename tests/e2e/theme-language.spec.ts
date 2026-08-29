import { expect, type Page, test } from "@playwright/test";
import {
  loginReviewer,
  navigateInsideApp,
  setUiLanguage,
  setUiTheme,
  startSmsSession,
  type UiLanguage,
  type UiTheme,
} from "./helpers";

interface FirstRenderedPreferences {
  language: string | null;
  theme: string | null;
  themePreference: string | null;
}

async function installFirstRenderProbe(
  page: Page,
  preferences: {
    language: UiLanguage;
    theme: UiTheme;
    colorScheme: "light" | "dark";
  },
) {
  await page.emulateMedia({ colorScheme: preferences.colorScheme });
  await page.addInitScript(({ language, theme }) => {
    localStorage.setItem("ks-language-preference", language);
    if (theme === "system") {
      localStorage.removeItem("ks-theme-preference");
    } else {
      localStorage.setItem("ks-theme-preference", theme);
    }
    const runtime = window as typeof window & {
      __ksFirstRenderedPreferences?: {
        language: string | null;
        theme: string | null;
        themePreference: string | null;
      };
    };
    const observer = new MutationObserver(() => {
      if (runtime.__ksFirstRenderedPreferences || !document.querySelector("#root > *")) return;
      runtime.__ksFirstRenderedPreferences = {
        language: document.documentElement.getAttribute("lang"),
        theme: document.documentElement.dataset.theme ?? null,
        themePreference: document.documentElement.dataset.themePreference ?? null,
      };
      observer.disconnect();
    });
    observer.observe(document, {
      attributes: true,
      childList: true,
      subtree: true,
    });
  }, preferences);
}

async function firstRenderedPreferences(page: Page): Promise<FirstRenderedPreferences> {
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (
            window as typeof window & {
              __ksFirstRenderedPreferences?: FirstRenderedPreferences;
            }
          ).__ksFirstRenderedPreferences,
      ),
    )
    .not.toBeUndefined();
  return page.evaluate(
    () =>
      (
        window as typeof window & {
          __ksFirstRenderedPreferences?: FirstRenderedPreferences;
        }
      ).__ksFirstRenderedPreferences as FirstRenderedPreferences,
  );
}

for (const language of ["en", "hi", "hi-Latn"] as const) {
  test(`TEST-LANGUAGE ${language} is correct before first render and persists`, async ({
    page,
  }) => {
    await installFirstRenderProbe(page, {
      language,
      theme: "light",
      colorScheme: "dark",
    });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await firstRenderedPreferences(page)).toEqual({
      language,
      theme: "light",
      themePreference: "light",
    });
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page.locator("html")).toHaveAttribute("data-language", language);
    await expect(page.getByRole("button", { name: /^Language / })).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await page.goto("/login");
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
}

const THEME_CASES = [
  {
    preference: "light",
    system: "dark",
    expected: "light",
  },
  {
    preference: "system",
    system: "dark",
    expected: "dark",
  },
  {
    preference: "dark",
    system: "light",
    expected: "dark",
  },
] as const;

for (const themeCase of THEME_CASES) {
  test(`TEST-THEME ${themeCase.preference} resolves and persists`, async ({ page }) => {
    await installFirstRenderProbe(page, {
      language: "en",
      theme: themeCase.preference,
      colorScheme: themeCase.system,
    });
    await page.goto("/");
    expect(await firstRenderedPreferences(page)).toEqual({
      language: "en",
      theme: themeCase.expected,
      themePreference: themeCase.preference,
    });
    await expect(page.locator("html")).toHaveAttribute("data-theme", themeCase.expected);
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme-preference",
      themeCase.preference,
    );
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", themeCase.expected);
    await page.goto("/login");
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme-preference",
      themeCase.preference,
    );
  });
}

test("TEST-PREFERENCES selectors support keyboard and system changes", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Preference interaction runs once.");
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");

  const language = page.getByRole("button", { name: /^Language / });
  await language.focus();
  await page.keyboard.press("End");
  await expect(page.getByRole("option", { name: "Hinglish" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "hi-Latn");
  await expect(language).toBeFocused();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "hi-Latn");

  await setUiTheme(page, "dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await setUiTheme(page, "system");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(await page.evaluate(() => localStorage.getItem("ks-theme-preference"))).toBeNull();
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("TEST-LANGUAGE SMS language remains independent from interface language", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Independent language check runs once.");
  await loginReviewer(page);
  await startSmsSession(page);
  await setUiLanguage(page, "hi");
  await page
    .getByRole("group", { name: "Message language" })
    .getByRole("button", { name: "English" })
    .click();
  await expect(page.locator("html")).toHaveAttribute("lang", "hi");
  await navigateInsideApp(page, "/app");
  await expect(page.locator("html")).toHaveAttribute("lang", "hi");
});
