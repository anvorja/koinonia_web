import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import { VisitItem } from "@/features/visits/components/VisitItem"
import { useOpenVisits } from "@/features/visits/hooks/useVisits"
import { useAuth } from "@/hooks/useAuth"

export function ManageVisitsPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Visitas"
        description="Personas que quieren que la iglesia las visite. Queda registro de quién abre cada dirección."
      />
      {account?.secondFactorNeeded ? <SecondFactorNotice /> : <Open />}
    </div>
  )
}

function Open() {
  return (
    <QueryState
      query={useOpenVisits()}
      empty="Nadie espera una visita. Para abrir una, busca a la persona en «Fichas»."
    >
      {(visits) => (
        <ul className="divide-y rounded-2xl bg-card px-5">
          {visits.map((visit) => (
            <VisitItem key={visit.id} visit={visit} />
          ))}
        </ul>
      )}
    </QueryState>
  )
}
