import { PageHeader } from "@/components/PageHeader"
import { OfficeOnly } from "@/features/records/components/OfficeOnly"
import { WaitingList } from "@/features/verification/components/WaitingList"

export function WaitingPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Verificaciones"
        description="Personas que se registraron por su cuenta y esperan que la iglesia las confirme. Quien envió primero va primero."
      />
      <OfficeOnly>
        <WaitingList />
      </OfficeOnly>
    </div>
  )
}
