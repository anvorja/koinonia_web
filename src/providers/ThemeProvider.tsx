import { useCallback, useEffect, useMemo, useState } from "react"
import type { ReactNode } from "react"
import { ThemeContext } from "@/contexts/ThemeContext"
import {
  THEME_KEY,
  applyPreference,
  readPreference,
  savePreference,
} from "@/lib/theme"
import type { ThemePreference } from "@/lib/theme"

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setState] = useState(readPreference)

  const setPreference = useCallback((next: ThemePreference) => {
    savePreference(next)
    setState(next)
  }, [])

  useEffect(() => {
    applyPreference(preference)
    if (preference !== "system") return
    const device = matchMedia("(prefers-color-scheme: dark)")
    const follow = () => applyPreference("system")
    device.addEventListener("change", follow)
    return () => device.removeEventListener("change", follow)
  }, [preference])

  // Keeps other open tabs of this device in step.
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === THEME_KEY || event.key === null) {
        setState(readPreference())
      }
    }
    window.addEventListener("storage", sync)
    return () => window.removeEventListener("storage", sync)
  }, [])

  const value = useMemo(
    () => ({ preference, setPreference }),
    [preference, setPreference]
  )
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
