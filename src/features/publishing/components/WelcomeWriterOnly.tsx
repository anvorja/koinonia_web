import type { ReactNode } from "react"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { useAuth } from "@/hooks/useAuth"

export function WelcomeWriterOnly({ children }: { children: ReactNode }) {
  const { account } = useAuth()
  return (
    <RoleOnly
      allowed={account?.writesWelcome}
      denied="Tu cuenta no prepara estos textos."
    >
      {children}
    </RoleOnly>
  )
}
