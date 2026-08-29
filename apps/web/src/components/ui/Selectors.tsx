import { Check, ChevronDown, Languages, Monitor, Moon, Sun } from "lucide-react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

export type LanguageValue = "en" | "hi" | "hi-Latn";
export type ThemePreferenceValue = "light" | "system" | "dark";
export type ResolvedThemeValue = "light" | "dark";

function classes(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

const DEFAULT_LANGUAGE_OPTION = {
  value: "en",
  label: "English",
  shortLabel: "EN",
  lang: "en",
} as const;

const LANGUAGE_OPTIONS: ReadonlyArray<{
  value: LanguageValue;
  label: string;
  shortLabel: string;
  lang: LanguageValue;
}> = [
  DEFAULT_LANGUAGE_OPTION,
  { value: "hi", label: "हिन्दी", shortLabel: "हि", lang: "hi" },
  { value: "hi-Latn", label: "Hinglish", shortLabel: "Hi", lang: "hi-Latn" },
];

export interface LanguageSelectorProps {
  value: LanguageValue;
  onChange(value: LanguageValue): void;
  compact?: boolean;
  placement?: "start" | "end";
  label?: string;
  className?: string;
}

export function LanguageSelector({
  value,
  onChange,
  compact = false,
  placement = "end",
  label = "Language",
  className,
}: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() =>
    Math.max(
      0,
      LANGUAGE_OPTIONS.findIndex((option) => option.value === value),
    ),
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pendingActiveRef = useRef<number | null>(null);
  const reactId = useId().replace(/:/g, "");
  const labelId = `language-selector-${reactId}-label`;
  const listboxId = `language-selector-${reactId}-listbox`;
  const selected =
    LANGUAGE_OPTIONS.find((option) => option.value === value) ?? DEFAULT_LANGUAGE_OPTION;

  useEffect(() => {
    if (!open) return;
    const selectedIndex =
      pendingActiveRef.current ??
      Math.max(
        0,
        LANGUAGE_OPTIONS.findIndex((option) => option.value === value),
      );
    pendingActiveRef.current = null;
    setActive(selectedIndex);
    const frame = window.requestAnimationFrame(() => optionRefs.current[selectedIndex]?.focus());
    const outside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const focusOutside = (event: FocusEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const layoutChanged = () => setOpen(false);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", focusOutside);
    window.addEventListener("resize", layoutChanged);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", focusOutside);
      window.removeEventListener("resize", layoutChanged);
    };
  }, [open, value]);

  const focusOption = (index: number) => {
    const next = (index + LANGUAGE_OPTIONS.length) % LANGUAGE_OPTIONS.length;
    setActive(next);
    optionRefs.current[next]?.focus();
  };

  const choose = (next: LanguageValue) => {
    onChange(next);
    setOpen(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
  };

  const onOptionKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number,
    optionValue: LanguageValue,
  ) => {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowRight":
        event.preventDefault();
        focusOption(index + 1);
        break;
      case "ArrowUp":
      case "ArrowLeft":
        event.preventDefault();
        focusOption(index - 1);
        break;
      case "Home":
      case "End":
        event.preventDefault();
        focusOption(event.key === "Home" ? 0 : LANGUAGE_OPTIONS.length - 1);
        break;
      case "Escape":
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus({ preventScroll: true });
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(optionValue);
        break;
    }
  };

  return (
    <div
      ref={rootRef}
      className={classes(
        "language-selector",
        compact && "language-selector--compact",
        `language-selector--${placement}`,
        className,
      )}
    >
      <span className="language-selector__label" id={labelId}>
        {label}
      </span>
      <div className="language-selector__control">
        <button
          ref={triggerRef}
          className="language-selector__trigger"
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          aria-labelledby={`${labelId} language-selector-${reactId}-value`}
          data-state={open ? "open" : "closed"}
          onClick={() => setOpen((current) => !current)}
          onKeyDown={(event) => {
            if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
              event.preventDefault();
              pendingActiveRef.current =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? LANGUAGE_OPTIONS.length - 1
                    : Math.max(
                        0,
                        LANGUAGE_OPTIONS.findIndex((option) => option.value === value),
                      );
              setOpen(true);
            } else if (event.key === "Escape" && open) {
              event.preventDefault();
              setOpen(false);
            }
          }}
        >
          <Languages className="language-selector__icon" size={17} aria-hidden="true" />
          <span
            className="language-selector__value"
            id={`language-selector-${reactId}-value`}
            lang={selected.lang}
          >
            {selected.label}
          </span>
          <span className="language-selector__short" lang={selected.lang} aria-hidden="true">
            {selected.shortLabel}
          </span>
          <ChevronDown className="language-selector__chevron" size={16} aria-hidden="true" />
        </button>
        {open && (
          <div
            className="language-selector__listbox"
            id={listboxId}
            role="listbox"
            aria-labelledby={labelId}
          >
            {LANGUAGE_OPTIONS.map((option, index) => (
              <button
                ref={(node) => {
                  optionRefs.current[index] = node;
                }}
                className={classes("language-selector__option", active === index && "is-active")}
                type="button"
                role="option"
                key={option.value}
                lang={option.lang}
                aria-selected={value === option.value}
                tabIndex={active === index ? 0 : -1}
                onFocus={() => setActive(index)}
                onPointerMove={() => setActive(index)}
                onClick={() => choose(option.value)}
                onKeyDown={(event) => onOptionKeyDown(event, index, option.value)}
              >
                <span>{option.label}</span>
                {value === option.value && <Check size={17} aria-hidden="true" />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "system", label: "System", icon: Monitor },
  { value: "dark", label: "Dark", icon: Moon },
] as const;

export interface ThemeSelectorProps {
  preference: ThemePreferenceValue;
  resolvedTheme: ResolvedThemeValue;
  onChange(value: ThemePreferenceValue): void;
  compact?: boolean;
  inverse?: boolean;
  label?: string;
  className?: string;
}

export function ThemeSelector({
  preference,
  resolvedTheme,
  onChange,
  compact = false,
  inverse = false,
  label = "Color theme",
  className,
}: ThemeSelectorProps) {
  return (
    <fieldset
      className={classes(
        "theme-selector",
        "theme-segmented-control",
        compact && "theme-selector--compact",
        inverse && "theme-selector--inverse",
        className,
      )}
      data-resolved-theme={resolvedTheme}
    >
      <legend className="sr-only">{label}</legend>
      {THEME_OPTIONS.map(({ value, label: optionLabel, icon: Icon }) => (
        <button
          className={classes(
            "theme-selector__option",
            "theme-segmented-control__option",
            preference === value && "is-active",
          )}
          key={value}
          type="button"
          aria-label={
            value === "system" ? `System theme, currently ${resolvedTheme}` : `${optionLabel} theme`
          }
          aria-pressed={preference === value}
          onClick={() => onChange(value)}
        >
          <Icon size={17} aria-hidden="true" />
          <span className="theme-segmented-control__label">{optionLabel}</span>
        </button>
      ))}
    </fieldset>
  );
}
