import { useTheme } from "../context/ThemeContext";
import { ThemeSelector } from "./ui/Selectors";

export function ThemeToggle({
  inverse = false,
  compact = false,
}: {
  inverse?: boolean;
  compact?: boolean;
}) {
  const { preference, resolvedTheme, setPreference } = useTheme();
  return (
    <ThemeSelector
      preference={preference}
      resolvedTheme={resolvedTheme}
      onChange={setPreference}
      inverse={inverse}
      compact={compact}
      className={`theme-toggle ${inverse ? "theme-toggle--inverse" : ""}`}
    />
  );
}

export { ThemeSelector };
