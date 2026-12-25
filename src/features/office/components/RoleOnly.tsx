import type { ReactNode } from "react"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import { useAuth } from "@/hooks/useAuth"

/** The server decides; this only avoids showing screens that would fail. */
export function RoleOnly({
  allowed,
  denied,
  children,
}: {
  allowed: boolean | undefined
  denied: string
  children: ReactNode
}) {
  const { account } = useAuth()
  if (allowed) return children
  if (account?.secondFactorNeeded) return <SecondFactorNotice />
  return (
    <p className="max-w-prose">
      {denied} Si crees que debería, habla con la iglesia.
    </p>
  )
}
