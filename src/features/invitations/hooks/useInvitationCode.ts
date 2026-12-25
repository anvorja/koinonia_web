import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { forgetCode, pendingCode } from "@/features/invitations/pendingCode"

/** Code that came in the link, or that was waiting while the person signed in. */
export function useInvitationCode() {
  const { hash, pathname } = useLocation()
  const navigate = useNavigate()
  const [code, setCode] = useState(() => hash.slice(1) || pendingCode() || "")

  useEffect(() => {
    forgetCode()
    // Leaves no copy of the code in the address bar nor in the history.
    if (hash) void navigate(pathname, { replace: true })
  }, [hash, pathname, navigate])

  return [code, setCode] as const
}
