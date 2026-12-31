import type { ReactNode } from "react"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import { RecognitionNotice } from "@/features/verification/components/RecognitionNotice"
import { useAuth } from "@/hooks/useAuth"
import { useWatching } from "@/hooks/useWatching"

/** The server decides; this only explains it before asking. */
export function CommunityOnly({ children }: { children: ReactNode }) {
  const { account } = useAuth()
  const watching = useWatching()
  if (!account) return <p role="status">Cargando…</p>
  if (account.communityAccess || watching) return children
  if (account.secondFactorNeeded) return <SecondFactorNotice />
  return (
    <div className="space-y-6">
      <p className="max-w-prose">
        Esto se abre cuando la iglesia verifica tu cuenta.
      </p>
      <RecognitionNotice />
    </div>
  )
}
