import { expect, type Locator, test } from "@playwright/test";
import { loginReviewer, setUiTheme, startSmsSession } from "./helpers";

type Theme = "light" | "dark";
type PairKind = "text" | "ui";

interface ContrastPair {
  id: string;
  theme: Theme;
  foregroundToken: string;
  backgroundToken: string;
  kind: PairKind;
}

const FOUNDATION = {
  light: {
    "--color-canvas": "#fff8ed",
    "--color-surface": "#ffffff",
    "--color-surface-raised": "#ffffff",
    "--color-surface-muted": "#f1f5f2",
    "--color-surface-strong": "#143d33",
    "--color-on-surface-strong": "#ffffff",
    "--color-on-surface-strong-muted": "#c8d8d1",
    "--color-text": "#1d302a",
    "--color-text-muted": "#4d625a",
    "--color-text-subtle": "#5b6f67",
    "--color-border-control": "#748c81",
    "--color-primary-fg": "#176c5c",
    "--color-primary-soft": "#dcf2ea",
    "--color-primary-fill": "#0e6554",
    "--color-primary-fill-hover": "#0a5749",
    "--color-primary-fill-active": "#08483d",
    "--color-on-primary-fill": "#ffffff",
    "--color-secondary-fg": "#365fa8",
    "--color-secondary-soft": "#e8eefa",
    "--color-secondary-fill": "#365fa8",
    "--color-secondary-fill-hover": "#2b4f8e",
    "--color-secondary-fill-active": "#2b4f8e",
    "--color-on-secondary-fill": "#ffffff",
    "--color-warm-fg": "#a45110",
    "--color-warm-soft": "#fff0dc",
    "--color-warm-fill": "#e9863b",
    "--color-on-warm-fill": "#1d302a",
    "--color-focus-ring": "#1d302a",
    "--color-focus-gap": "#fff8ed",
    "--color-disabled-text": "#4d625a",
    "--color-disabled-surface": "#f1f5f2",
    "--color-disabled-border": "#748c81",
    "--sms-bubble-citizen": "#dcf2ea",
    "--sms-meta-on-citizen-fill": "#4d625a",
  },
  dark: {
    "--color-canvas": "#0e1714",
    "--color-surface": "#19251f",
    "--color-surface-raised": "#203029",
    "--color-surface-muted": "#23362d",
    "--color-surface-strong": "#09110e",
    "--color-on-surface-strong": "#f3f6f2",
    "--color-on-surface-strong-muted": "#bac7c0",
    "--color-text": "#f3f6f2",
    "--color-text-muted": "#bac7c0",
    "--color-text-subtle": "#a4b3ab",
    "--color-border-control": "#6a8479",
    "--color-primary-fg": "#82d8bd",
    "--color-primary-soft": "#193f35",
    "--color-primary-fill": "#1f6a58",
    "--color-primary-fill-hover": "#175a4b",
    "--color-primary-fill-active": "#10483c",
    "--color-on-primary-fill": "#f3f6f2",
    "--color-secondary-fg": "#afc8f4",
    "--color-secondary-soft": "#263855",
    "--color-secondary-fill": "#365fa8",
    "--color-secondary-fill-hover": "#2e528f",
    "--color-secondary-fill-active": "#2e528f",
    "--color-on-secondary-fill": "#f3f6f2",
    "--color-warm-fg": "#f2b572",
    "--color-warm-soft": "#4a2f1c",
    "--color-warm-fill": "#e9863b",
    "--color-on-warm-fill": "#1d302a",
    "--color-focus-ring": "#ffe174",
    "--color-focus-gap": "#0e1714",
    "--color-disabled-text": "#bac7c0",
    "--color-disabled-surface": "#23362d",
    "--color-disabled-border": "#6a8479",
    "--sms-bubble-citizen": "#1f6a58",
    "--sms-meta-on-citizen-fill": "#f3f6f2",
  },
} as const;

const STATUS = {
  light: {
    success: ["#17623b", "#e2f5e9", "#17623b", "#ffffff"],
    warning: ["#794900", "#fff0c5", "#875200", "#ffffff"],
    danger: ["#9d2e3f", "#fbe5e9", "#9d2e3f", "#ffffff"],
    info: ["#1c607e", "#e1f2f8", "#1c607e", "#ffffff"],
  },
  dark: {
    success: ["#94dfb4", "#183f2d", "#28754a", "#f3f6f2"],
    warning: ["#f2cf7c", "#463718", "#875e00", "#f3f6f2"],
    danger: ["#f2a4af", "#4c252d", "#a14250", "#f3f6f2"],
    info: ["#9cd6eb", "#193d4a", "#256a83", "#f3f6f2"],
  },
} as const;

const SERVICE = {
  light: {
    payments: ["#a45110", "#fff0df", "#a45110", "#ffffff"],
    registration: ["#245fae", "#e7f0ff", "#245fae", "#ffffff"],
    profile: ["#6743a0", "#f0eafb", "#6743a0", "#ffffff"],
    grievance: ["#a53650", "#fbe8ed", "#a53650", "#ffffff"],
    discovery: ["#08756e", "#def3ef", "#08756e", "#ffffff"],
    help: ["#4056a3", "#e9edff", "#4056a3", "#ffffff"],
  },
  dark: {
    payments: ["#f1af75", "#4a2c1c", "#8f440f", "#f3f6f2"],
    registration: ["#a8c6f7", "#203959", "#365fa8", "#f3f6f2"],
    profile: ["#cbb4ef", "#392d51", "#6743a0", "#f3f6f2"],
    grievance: ["#f1a8b8", "#4c2934", "#963b52", "#f3f6f2"],
    discovery: ["#94dcd2", "#183f3a", "#1f6a62", "#f3f6f2"],
    help: ["#bdc6ff", "#2b3256", "#46549a", "#f3f6f2"],
  },
} as const;

function canonicalTokens(theme: Theme): Record<string, string> {
  const result: Record<string, string> = { ...FOUNDATION[theme] };
  for (const [family, [foreground, soft, fill, onFill]] of Object.entries(STATUS[theme])) {
    result[`--status-${family}-fg`] = foreground;
    result[`--status-${family}-soft`] = soft;
    result[`--status-${family}-fill`] = fill;
    result[`--status-${family}-on-fill`] = onFill;
  }
  for (const [family, [foreground, soft, fill, onFill]] of Object.entries(SERVICE[theme])) {
    result[`--service-${family}-fg`] = foreground;
    result[`--service-${family}-soft`] = soft;
    result[`--service-${family}-fill`] = fill;
    result[`--service-${family}-on-fill`] = onFill;
  }
  return result;
}

function pair(
  theme: Theme,
  id: string,
  foregroundToken: string,
  backgroundToken: string,
  kind: PairKind = "text",
): ContrastPair {
  return { id: `${theme}:${id}`, theme, foregroundToken, backgroundToken, kind };
}

function buildRegistry(): ContrastPair[] {
  const pairs: ContrastPair[] = [];
  for (const theme of ["light", "dark"] as const) {
    pairs.push(
      pair(theme, "text/canvas", "--color-text", "--color-canvas"),
      pair(theme, "text/surface", "--color-text", "--color-surface"),
      pair(theme, "muted/canvas", "--color-text-muted", "--color-canvas"),
      pair(theme, "muted/surface", "--color-text-muted", "--color-surface"),
      pair(theme, "subtle/surface", "--color-text-subtle", "--color-surface"),
      pair(theme, "control-border/surface", "--color-border-control", "--color-surface", "ui"),
      pair(theme, "control-border/muted", "--color-border-control", "--color-surface-muted", "ui"),
      pair(theme, "on-strong/strong", "--color-on-surface-strong", "--color-surface-strong"),
      pair(
        theme,
        "muted-on-strong/strong",
        "--color-on-surface-strong-muted",
        "--color-surface-strong",
      ),
      pair(theme, "primary-fg/canvas", "--color-primary-fg", "--color-canvas"),
      pair(theme, "primary-fg/surface", "--color-primary-fg", "--color-surface"),
      pair(theme, "primary-fg/soft", "--color-primary-fg", "--color-primary-soft"),
      pair(theme, "on-primary/fill", "--color-on-primary-fill", "--color-primary-fill"),
      pair(theme, "on-primary/hover", "--color-on-primary-fill", "--color-primary-fill-hover"),
      pair(theme, "on-primary/active", "--color-on-primary-fill", "--color-primary-fill-active"),
      pair(theme, "secondary-fg/soft", "--color-secondary-fg", "--color-secondary-soft"),
      pair(theme, "on-secondary/fill", "--color-on-secondary-fill", "--color-secondary-fill"),
      pair(
        theme,
        "on-secondary/hover",
        "--color-on-secondary-fill",
        "--color-secondary-fill-hover",
      ),
      pair(
        theme,
        "on-secondary/active",
        "--color-on-secondary-fill",
        "--color-secondary-fill-active",
      ),
      pair(theme, "warm-fg/soft", "--color-warm-fg", "--color-warm-soft"),
      pair(theme, "on-warm/fill", "--color-on-warm-fill", "--color-warm-fill"),
      pair(theme, "focus/canvas", "--color-focus-ring", "--color-canvas", "ui"),
      pair(theme, "focus/surface", "--color-focus-ring", "--color-surface", "ui"),
      pair(theme, "disabled/text", "--color-disabled-text", "--color-disabled-surface"),
      pair(theme, "disabled/border", "--color-disabled-border", "--color-disabled-surface", "ui"),
      pair(theme, "sms-meta/citizen", "--sms-meta-on-citizen-fill", "--sms-bubble-citizen"),
    );

    for (const family of Object.keys(STATUS[theme])) {
      pairs.push(
        pair(theme, `status-${family}/soft`, `--status-${family}-fg`, `--status-${family}-soft`),
        pair(
          theme,
          `status-${family}/fill`,
          `--status-${family}-on-fill`,
          `--status-${family}-fill`,
        ),
        pair(theme, `status-${family}/canvas`, `--status-${family}-fg`, "--color-canvas"),
        pair(theme, `status-${family}/surface`, `--status-${family}-fg`, "--color-surface"),
      );
    }
    for (const family of Object.keys(SERVICE[theme])) {
      pairs.push(
        pair(theme, `service-${family}/soft`, `--service-${family}-fg`, `--service-${family}-soft`),
        pair(
          theme,
          `service-${family}/fill`,
          `--service-${family}-on-fill`,
          `--service-${family}-fill`,
        ),
        pair(theme, `service-${family}/canvas`, `--service-${family}-fg`, "--color-canvas"),
        pair(theme, `service-${family}/surface`, `--service-${family}-fg`, "--color-surface"),
      );
    }
  }
  return pairs;
}

const CONTRAST_REGISTRY = buildRegistry();

interface Rgba {
  red: number;
  green: number;
  blue: number;
  alpha: number;
}

function parseColor(value: string): Rgba {
  const normalized = value.trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/u.test(normalized)) {
    return {
      red: Number.parseInt(`${normalized[1]}${normalized[1]}`, 16),
      green: Number.parseInt(`${normalized[2]}${normalized[2]}`, 16),
      blue: Number.parseInt(`${normalized[3]}${normalized[3]}`, 16),
      alpha: 1,
    };
  }
  if (/^#[0-9a-f]{6}$/u.test(normalized)) {
    return {
      red: Number.parseInt(normalized.slice(1, 3), 16),
      green: Number.parseInt(normalized.slice(3, 5), 16),
      blue: Number.parseInt(normalized.slice(5, 7), 16),
      alpha: 1,
    };
  }
  const parts = normalized.match(/[\d.]+/gu)?.map(Number) ?? [];
  if ((normalized.startsWith("rgb(") || normalized.startsWith("rgba(")) && parts.length >= 3) {
    return {
      red: parts[0] ?? 0,
      green: parts[1] ?? 0,
      blue: parts[2] ?? 0,
      alpha: parts[3] ?? 1,
    };
  }
  throw new Error(`Unsupported color value: ${value}`);
}

function composite(foreground: Rgba, background: Rgba): Rgba {
  const alpha = foreground.alpha + background.alpha * (1 - foreground.alpha);
  if (alpha === 0) return { red: 0, green: 0, blue: 0, alpha: 0 };
  return {
    red:
      (foreground.red * foreground.alpha +
        background.red * background.alpha * (1 - foreground.alpha)) /
      alpha,
    green:
      (foreground.green * foreground.alpha +
        background.green * background.alpha * (1 - foreground.alpha)) /
      alpha,
    blue:
      (foreground.blue * foreground.alpha +
        background.blue * background.alpha * (1 - foreground.alpha)) /
      alpha,
    alpha,
  };
}

function channelLuminance(channel: number): number {
  const srgb = channel / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

function luminance(color: Rgba): number {
  return (
    0.2126 * channelLuminance(color.red) +
    0.7152 * channelLuminance(color.green) +
    0.0722 * channelLuminance(color.blue)
  );
}

function contrastRatio(foreground: string | Rgba, background: string | Rgba): number {
  const foregroundColor = typeof foreground === "string" ? parseColor(foreground) : foreground;
  const backgroundColor = typeof background === "string" ? parseColor(background) : background;
  const opaqueBackground =
    backgroundColor.alpha === 1
      ? backgroundColor
      : composite(backgroundColor, { red: 255, green: 255, blue: 255, alpha: 1 });
  const opaqueForeground =
    foregroundColor.alpha === 1 ? foregroundColor : composite(foregroundColor, opaqueBackground);
  const foregroundLuminance = luminance(opaqueForeground);
  const backgroundLuminance = luminance(opaqueBackground);
  return (
    (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
    (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
  );
}

function effectiveBackground(values: string[]): Rgba {
  let result: Rgba = { red: 255, green: 255, blue: 255, alpha: 1 };
  for (const value of [...values].reverse()) {
    const next = parseColor(value);
    if (next.alpha > 0) result = composite(next, result);
  }
  return result;
}

function normalizedColor(value: string): string {
  const color = parseColor(value);
  return `${Math.round(color.red)},${Math.round(color.green)},${Math.round(color.blue)},${color.alpha}`;
}

async function renderedSample(locator: Locator) {
  await expect(locator).toBeVisible();
  return locator.evaluate((element) => {
    const backgrounds: string[] = [];
    let current: Element | null = element;
    while (current) {
      backgrounds.push(getComputedStyle(current).backgroundColor);
      current = current.parentElement;
    }
    const style = getComputedStyle(element);
    return {
      color: style.color,
      borderColor: style.borderTopColor,
      backgrounds,
      outlineColor: style.outlineColor,
      outlineWidth: style.outlineWidth,
      outlineStyle: style.outlineStyle,
    };
  });
}

async function expectRenderedContrast(
  id: string,
  locator: Locator,
  kind: "text" | "border" = "text",
  threshold = kind === "text" ? 4.5 : 3,
) {
  const sample = await renderedSample(locator);
  const background = effectiveBackground(sample.backgrounds);
  const foreground = kind === "text" ? sample.color : sample.borderColor;
  const ratio = contrastRatio(foreground, background);
  expect
    .soft(ratio, `${id}: ${foreground} against rendered background must be at least ${threshold}:1`)
    .toBeGreaterThanOrEqual(threshold);
}

test("TEST-CONTRAST canonical registry is complete and passes unrounded WCAG math", () => {
  const ids = new Set(CONTRAST_REGISTRY.map(({ id }) => id));
  expect(ids.size).toBe(CONTRAST_REGISTRY.length);
  for (const theme of ["light", "dark"] as const) {
    for (const family of ["success", "warning", "danger", "info"] as const) {
      expect(ids).toContain(`${theme}:status-${family}/soft`);
      expect(ids).toContain(`${theme}:status-${family}/fill`);
      expect(ids).toContain(`${theme}:status-${family}/canvas`);
      expect(ids).toContain(`${theme}:status-${family}/surface`);
    }
    for (const family of [
      "payments",
      "registration",
      "profile",
      "grievance",
      "discovery",
      "help",
    ] as const) {
      expect(ids).toContain(`${theme}:service-${family}/soft`);
      expect(ids).toContain(`${theme}:service-${family}/fill`);
      expect(ids).toContain(`${theme}:service-${family}/canvas`);
      expect(ids).toContain(`${theme}:service-${family}/surface`);
    }
  }

  for (const registered of CONTRAST_REGISTRY) {
    const tokens = canonicalTokens(registered.theme);
    const foreground = tokens[registered.foregroundToken];
    const background = tokens[registered.backgroundToken];
    expect(foreground, `${registered.id} foreground token is registered`).toBeTruthy();
    expect(background, `${registered.id} background token is registered`).toBeTruthy();
    const threshold = registered.kind === "text" ? 4.5 : 3;
    expect(
      contrastRatio(foreground ?? "", background ?? ""),
      `${registered.id} must meet ${threshold}:1`,
    ).toBeGreaterThanOrEqual(threshold);
  }

  expect(contrastRatio("#ffffff", "#e9863b")).toBeLessThan(4.5);
  expect(contrastRatio("#f3f6f2", "#e9863b")).toBeLessThan(4.5);
});

for (const theme of ["light", "dark"] as const) {
  test(`TEST-CONTRAST ${theme} computed tokens match the canonical registry`, async ({ page }) => {
    await page.goto("/");
    await setUiTheme(page, theme);
    const expected = canonicalTokens(theme);
    const actual = await page.evaluate((tokens) => {
      const style = getComputedStyle(document.documentElement);
      return Object.fromEntries(
        tokens.map((token) => [token, style.getPropertyValue(token).trim().toLowerCase()]),
      );
    }, Object.keys(expected));
    expect(
      Object.fromEntries(
        Object.entries(actual).map(([token, value]) => [token, normalizedColor(value)]),
      ),
    ).toEqual(
      Object.fromEntries(
        Object.entries(expected).map(([token, value]) => [token, normalizedColor(value)]),
      ),
    );
  });

  test(`TEST-CONTRAST ${theme} rendered public states use valid actual pairs`, async ({ page }) => {
    await page.goto("/");
    await setUiTheme(page, theme);
    await expectRenderedContrast(`${theme}:body`, page.locator("body"));
    await expectRenderedContrast(`${theme}:hero`, page.locator("#public-hero-title"));
    await expectRenderedContrast(
      `${theme}:input-boundary`,
      page.getByLabel("What went wrong?"),
      "border",
    );
    const primary = page.getByRole("button", { name: "Show my next action" });
    await expectRenderedContrast(`${theme}:primary-default`, primary);
    await primary.hover();
    await expectRenderedContrast(`${theme}:primary-hover`, primary);
    await page.mouse.down();
    await expectRenderedContrast(`${theme}:primary-active`, primary);
    await page.mouse.up();
    await expectRenderedContrast(
      `${theme}:service-family-icon`,
      page.locator(".public-service-card__icon").first(),
    );
    await page.getByText("Read the synthetic SMS example", { exact: true }).click();
    await expectRenderedContrast(
      `${theme}:public-sms-citizen`,
      page.locator(".public-sms__preview .is-citizen p"),
    );
    await expectRenderedContrast(
      `${theme}:public-sms-service`,
      page.locator(".public-sms__preview .is-service p"),
    );
    await expectRenderedContrast(`${theme}:public-sms-heading`, page.locator("#sms-title"));
    await expectRenderedContrast(
      `${theme}:public-sms-eyebrow`,
      page.locator(".public-sms__layout > div > .eyebrow"),
    );
    await expectRenderedContrast(`${theme}:final-cta-heading`, page.locator("#final-cta-title"));

    await primary.focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(primary).toBeFocused();
    const focus = await renderedSample(primary);
    expect(Number.parseFloat(focus.outlineWidth)).toBeGreaterThanOrEqual(2);
    expect(focus.outlineStyle).not.toBe("none");
    expect(
      contrastRatio(focus.outlineColor, effectiveBackground(focus.backgrounds.slice(1))),
      `${theme}: primary focus indicator`,
    ).toBeGreaterThanOrEqual(3);
  });
}

test("TEST-CONTRAST SMS citizen, service, and metadata bubbles use actual valid pairs", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "SMS rendered probes run once.");
  await loginReviewer(page);
  await startSmsSession(page);
  const input = page.getByLabel("Type a message");
  await input.fill("PM Kisan ka paisa nahi aaya");
  await page.getByRole("button", { name: "Send synthetic message" }).click();
  await expect(page.locator(".message-bubble--inbound").last()).toBeVisible({ timeout: 90_000 });
  await expect(page.locator(".message-bubble--outbound").last()).toBeVisible();

  for (const theme of ["light", "dark"] as const) {
    await setUiTheme(page, theme);
    await expectRenderedContrast(
      `${theme}:sms-citizen-copy`,
      page.locator(".message-bubble--inbound p").last(),
    );
    await expectRenderedContrast(
      `${theme}:sms-service-copy`,
      page.locator(".message-bubble--outbound p").last(),
    );
    await expectRenderedContrast(
      `${theme}:sms-citizen-metadata`,
      page.locator(".message-bubble--inbound time").last(),
    );
  }
});

test("TEST-CONTRAST forced colors retain boundaries, selection, and focus", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/");
  const input = page.getByLabel("What went wrong?");
  await input.focus();
  const inputStyle = await input.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      borderWidth: style.borderTopWidth,
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
    };
  });
  expect(Number.parseFloat(inputStyle.borderWidth)).toBeGreaterThanOrEqual(1);
  expect(inputStyle.outlineStyle).not.toBe("none");
  expect(Number.parseFloat(inputStyle.outlineWidth)).toBeGreaterThanOrEqual(2);

  const bare = page.getByRole("button", { name: "Bare status" });
  await bare.click();
  await expect(bare).toHaveAttribute("aria-pressed", "true");
  const selectedBorder = await bare.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).borderTopWidth),
  );
  expect(selectedBorder).toBeGreaterThanOrEqual(2);
});
