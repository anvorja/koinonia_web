import { useSyncExternalStore } from "react"

const root = () => document.documentElement

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(root(), { attributeFilter: ["class"] })
  return () => observer.disconnect()
}

/** The theme on screen, for what is not painted with CSS. */
export const useDarkTheme = () =>
  useSyncExternalStore(subscribe, () => root().classList.contains("dark"))
