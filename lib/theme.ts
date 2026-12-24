const storageKey = "theme";

/**
 * Applies the saved theme before the first paint. Without a saved theme, the
 * preference of the operating system is used.
 */
export const applySavedThemeScript = `try{const t=localStorage.getItem("${storageKey}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}`;

export const toggleTheme = () => {
  const root = document.documentElement;
  const isDark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = isDark ? "light" : "dark";

  root.dataset.theme = theme;
  try {
    localStorage.setItem(storageKey, theme);
  } catch {
    // NOTE: storage can be blocked. The theme still changes for this visit.
  }
};
