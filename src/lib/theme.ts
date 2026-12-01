export type ThemeMode = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "zorie_theme_mode";
export const THEME_COLORS = { light: "#f7f1e6", dark: "#100e0b" } as const;

export function systemPrefersDark() {
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-color-scheme: dark)").matches)
  );
}

export function resolveTheme(mode: ThemeMode): ResolvedTheme {
  if (mode === "system") return systemPrefersDark() ? "dark" : "light";
  return mode;
}

export function readThemeMode(): ThemeMode {
  if (typeof window === "undefined") return "system";
  try {
    const mode = localStorage.getItem(THEME_STORAGE_KEY);
    if (mode === "light" || mode === "dark" || mode === "system") return mode;
    const legacy = localStorage.getItem("zorie_theme");
    if (legacy === "light" || legacy === "dark") return legacy;
  } catch {
    // ignore
  }
  return "system";
}

export function applyTheme(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  const resolved = resolveTheme(mode);
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.dataset.themeMode = mode;
  root.style.colorScheme = resolved;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", THEME_COLORS[resolved]);

  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
    // Keep the legacy key in sync for older code paths.
    localStorage.setItem("zorie_theme", resolved);
  } catch {
    // ignore
  }

  window.dispatchEvent(new CustomEvent("zorie-theme-change", { detail: mode }));
}
