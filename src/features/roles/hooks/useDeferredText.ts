import { useEffect, useState } from "react"

/** Waits for a pause in the typing, so there is not one request per letter. */
export function useDeferredText(text: string, delay = 300) {
  const [settled, setSettled] = useState(text)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(text), delay)
    return () => clearTimeout(timer)
  }, [text, delay])
  return settled
}
