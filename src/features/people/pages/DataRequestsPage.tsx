import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import { OpenRequestItem } from "@/features/people/components/OpenRequestItem"
import { useOpenRequests } from "@/features/people/hooks/usePeopleData"
import { useAuth } from "@/hooks/useAuth"

export function DataRequestsPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Solicitudes sobre datos"
        description="Correcciones y borrados que piden las personas. La más antigua va primero."
      />
      {account?.secondFactorNeeded ? <SecondFactorNotice /> : <Requests />}
    </div>
  )
}

function Requests() {
  const requests = useOpenRequests()
  return (
    <QueryState query={requests} empty="No hay solicitudes pendientes.">
      {(items) => (
        <ul className="divide-y rounded-2xl bg-card px-5">
          {items.map((request) => (
            <OpenRequestItem key={request.id} request={request} />
          ))}
        </ul>
      )}
    </QueryState>
  )
}
