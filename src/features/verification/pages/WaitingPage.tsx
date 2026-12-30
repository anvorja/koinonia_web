import { PageHeader } from "@/components/PageHeader"
import { Refresh } from "@/components/Refresh"
import { OfficeOnly } from "@/features/records/components/OfficeOnly"
import { WaitingList } from "@/features/verification/components/WaitingList"
import { useWaiting } from "@/features/verification/hooks/useDeclarations"

export function WaitingPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Verificaciones"
        description="Personas que se registraron por su cuenta y esperan que la iglesia las confirme. Quien envió primero va primero."
      />
      <OfficeOnly>
        <Waiting />
      </OfficeOnly>
    </div>
  )
}

function Waiting() {
  const query = useWaiting()
  return (
    <div className="space-y-4">
      <Refresh query={query}>La lista se actualiza sola.</Refresh>
      <WaitingList />
    </div>
  )
}
