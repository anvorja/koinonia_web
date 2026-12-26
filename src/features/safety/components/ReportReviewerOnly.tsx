import type { ReactNode } from "react"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { useAuth } from "@/hooks/useAuth"

export function ReportReviewerOnly({ children }: { children: ReactNode }) {
  const { account } = useAuth()
  return (
    <RoleOnly
      allowed={account?.attendsReports}
      denied="Tu cuenta no atiende denuncias."
    >
      {children}
    </RoleOnly>
  )
}
