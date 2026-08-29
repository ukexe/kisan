(() => {
  let preference = "system";
  try {
    const storedTheme = localStorage.getItem("ks-theme-preference");
    if (storedTheme === "light" || storedTheme === "dark") {
      preference = storedTheme;
    }
  } catch {
    // System preference still resolves when storage is unavailable.
  }
  const theme =
    preference === "light" || preference === "dark"
      ? preference
      : matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.themePreference = preference;
  document.documentElement.style.colorScheme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "dark" ? "#0E1714" : "#FFF8ED");

  let language = "en";
  try {
    const storedLanguage = localStorage.getItem("ks-language-preference");
    if (
      storedLanguage === "hi" ||
      storedLanguage === "hi-Latn" ||
      storedLanguage === "en"
    ) {
      language = storedLanguage;
    }
  } catch {
    // English remains the safe document-language default.
  }
  document.documentElement.dataset.language = language;
  document.documentElement.lang = language;
})();
