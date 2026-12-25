import type { ReactNode } from "react"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { useAuth } from "@/hooks/useAuth"

export function AgendaEditorOnly({ children }: { children: ReactNode }) {
  const { account } = useAuth()
  return (
    <RoleOnly
      allowed={account?.editsAgenda}
      denied="Tu cuenta no publica en la agenda."
    >
      {children}
    </RoleOnly>
  )
}
