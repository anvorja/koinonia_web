export type ThemePreference = "system" | "light" | "dark"

/** Kept only in this device; it is never sent to the account. */
export const THEME_KEY = "koinonia.theme"

const BACKGROUND = { light: "#F4F7F5", dark: "#101A16" }

export function readPreference(): ThemePreference {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    return saved === "light" || saved === "dark" ? saved : "system"
  } catch {
    return "system"
  }
}

export function savePreference(preference: ThemePreference) {
  try {
    if (preference === "system") {
      localStorage.removeItem(THEME_KEY)
    } else {
      localStorage.setItem(THEME_KEY, preference)
    }
  } catch {
    // Storage may be blocked: the choice lasts until the page is closed.
  }
}

export function applyPreference(preference: ThemePreference) {
  const deviceIsDark = matchMedia("(prefers-color-scheme: dark)").matches
  const theme =
    preference === "system" ? (deviceIsDark ? "dark" : "light") : preference
  const root = document.documentElement
  root.classList.remove("light", "dark")
  root.classList.add(theme)
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute("content", BACKGROUND[theme]))
}
