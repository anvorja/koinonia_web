import { useEffect } from "react"

/** Ctrl K, or Command K on a Mac. */
export function useShortcut(run: () => void) {
  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k")
        return
      event.preventDefault()
      run()
    }
    addEventListener("keydown", listen)
    return () => removeEventListener("keydown", listen)
  }, [run])
}
