import { type LucideIcon, Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const options: Array<{
  value: "light" | "system" | "dark";
  label: string;
  icon: LucideIcon;
}> = [
  { value: "light", label: "Light", icon: Sun },
  { value: "system", label: "System", icon: Monitor },
  { value: "dark", label: "Dark", icon: Moon },
];

export function ThemeToggle({ inverse = false }: { inverse?: boolean }) {
  const { preference, resolvedTheme, setPreference } = useTheme();
  return (
    <fieldset
      className={`theme-toggle theme-segmented-control ${inverse ? "theme-toggle--inverse" : ""}`}
      data-resolved-theme={resolvedTheme}
    >
      <legend className="sr-only">Color theme</legend>
      {options.map(({ value, label, icon: Icon }) => (
        <button
          className={`theme-segmented-control__option ${preference === value ? "is-active" : ""}`}
          key={value}
          type="button"
          aria-label={
            value === "system" ? `System theme, currently ${resolvedTheme}` : `${label} theme`
          }
          aria-pressed={preference === value}
          onClick={() => setPreference(value)}
        >
          <Icon size={16} aria-hidden="true" />
          <span className="theme-segmented-control__label">{label}</span>
        </button>
      ))}
    </fieldset>
  );
}
