(() => {
  try {
    const preference = localStorage.getItem("ks-theme-preference");
    const theme =
      preference === "light" || preference === "dark"
        ? preference
        : matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;

    const language = localStorage.getItem("ks-language-preference");
    if (language === "hi" || language === "hi-Latn" || language === "en") {
      document.documentElement.dataset.language = language;
      document.documentElement.lang = language;
    }
  } catch {
    // Storage can be unavailable in privacy modes; CSS and React keep safe defaults.
  }
})();
