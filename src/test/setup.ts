import "@testing-library/jest-dom/vitest"
import { afterEach, beforeEach, vi } from "vitest"

// jsdom has no layout, so there is nothing to scroll.
Element.prototype.scrollIntoView = () => {}

beforeEach(() => {
  localStorage.clear()
  document.documentElement.className = ""
  // As index.html says.
  document.documentElement.lang = "es"
  setDeviceTheme("light")
})

afterEach(() => {
  vi.unstubAllGlobals()
})

/** jsdom has no matchMedia: this one can change, like a device that turns dark at night. */
export function setDeviceTheme(theme: "light" | "dark", desktop = false) {
  const listeners = new Set<() => void>()
  const query = {
    matches: theme === "dark",
    addEventListener: (_: string, listener: () => void) =>
      listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) =>
      listeners.delete(listener),
  }
  vi.stubGlobal("matchMedia", (text: string) =>
    text.includes("min-width") ? { ...query, matches: desktop } : query
  )
  return (next: "light" | "dark") => {
    query.matches = next === "dark"
    listeners.forEach((listener) => listener())
  }
}
