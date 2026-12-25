import type { ReactNode } from "react"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { useAuth } from "@/hooks/useAuth"

export function OfficeOnly({ children }: { children: ReactNode }) {
  const { account } = useAuth()
  return (
    <RoleOnly
      allowed={account?.verifiesPeople}
      denied="Tu cuenta no lleva las fichas de la iglesia."
    >
      {children}
    </RoleOnly>
  )
}
