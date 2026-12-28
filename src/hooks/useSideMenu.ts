import { useState } from "react"

const KEY = "koinonia.menu"

/** The side menu, wide or with only its icons. It is remembered in this device. */
export function useSideMenu() {
  const [narrow, setNarrow] = useState(() => {
    try {
      return localStorage.getItem(KEY) === "narrow"
    } catch {
      return false
    }
  })
  const toggle = () => {
    setNarrow(!narrow)
    try {
      localStorage.setItem(KEY, narrow ? "wide" : "narrow")
    } catch {
      // Storage may be blocked: the choice lasts until the page is closed.
    }
  }
  return { narrow, toggle }
}
