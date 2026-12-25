import { useCallback } from "react"
import { useLocation, useNavigate } from "react-router"

/** Goes back to the list, which says what was just done. */
export function useLeaveWith(list: string) {
  const navigate = useNavigate()
  return useCallback(
    (done?: string) => void navigate(list, { state: done ? { done } : null }),
    [navigate, list]
  )
}

export function useDoneNotice() {
  const state: unknown = useLocation().state
  return state && typeof state === "object" && "done" in state
    ? String(state.done)
    : null
}
