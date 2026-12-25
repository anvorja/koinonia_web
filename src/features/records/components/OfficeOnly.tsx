import type { ReactNode } from "react"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import { useAuth } from "@/hooks/useAuth"

/** The server decides; this only avoids showing screens that would fail. */
export function OfficeOnly({ children }: { children: ReactNode }) {
  const { account } = useAuth()
  if (account?.verifiesPeople) return children
  if (account?.secondFactorNeeded) return <SecondFactorNotice />
  return (
    <p className="max-w-prose">
      Tu cuenta no lleva las fichas de la iglesia. Si crees que debería, habla
      con la iglesia.
    </p>
  )
}
