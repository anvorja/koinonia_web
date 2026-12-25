import { useSyncExternalStore } from "react"

/** The same width as the lg: classes. */
const QUERY = "(min-width: 64rem)"

const subscribe = (onChange: () => void) => {
  const width = matchMedia(QUERY)
  width.addEventListener("change", onChange)
  return () => width.removeEventListener("change", onChange)
}

/** For what is built differently on a large screen, not only arranged differently. */
export const useIsDesktop = () =>
  useSyncExternalStore(subscribe, () => matchMedia(QUERY).matches)
