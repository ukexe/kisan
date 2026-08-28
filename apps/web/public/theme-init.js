(() => {
  let preference = null;
  try {
    preference = localStorage.getItem("ks-theme-preference");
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
  document.documentElement.style.colorScheme = theme;
  try {
    const language = localStorage.getItem("ks-language-preference");
    if (language === "hi" || language === "hi-Latn" || language === "en") {
      document.documentElement.dataset.language = language;
    }
  } catch {
    // English remains the safe document-language default.
  }
  document.documentElement.lang = "en";
})();
