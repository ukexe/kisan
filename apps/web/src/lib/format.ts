export function activeLocale(): "en-IN" | "hi-IN" {
  return document.documentElement.dataset.language === "hi" ? "hi-IN" : "en-IN";
}

export function formatDisplayDate(
  value: string,
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  },
): string {
  return new Intl.DateTimeFormat(activeLocale(), options).format(new Date(value));
}

export function formatDisplayNumber(value: number): string {
  return new Intl.NumberFormat(activeLocale()).format(value);
}
