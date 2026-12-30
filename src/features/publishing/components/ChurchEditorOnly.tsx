import type { ReactNode } from "react"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { useAuth } from "@/hooks/useAuth"

export function ChurchEditorOnly({ children }: { children: ReactNode }) {
  const { account } = useAuth()
  return (
    <RoleOnly
      allowed={account?.editsChurch}
      denied="Tu cuenta no cambia los datos de la iglesia."
    >
      {children}
    </RoleOnly>
  )
}
