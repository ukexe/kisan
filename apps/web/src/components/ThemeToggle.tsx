import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export function ThemeToggle({ inverse = false }: { inverse?: boolean }) {
  const { preference, resolvedTheme, setPreference } = useTheme();
  const Icon = preference === "system" ? Monitor : resolvedTheme === "dark" ? Moon : Sun;
  return (
    <label className={`theme-toggle ${inverse ? "theme-toggle--inverse" : ""}`}>
      <Icon size={16} aria-hidden="true" />
      <span className="sr-only">Color theme</span>
      <select
        aria-label="Color theme"
        value={preference}
        onChange={(event) => setPreference(event.target.value as "system" | "light" | "dark")}
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
}
