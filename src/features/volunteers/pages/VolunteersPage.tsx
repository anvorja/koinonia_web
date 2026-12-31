import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { WatchNotice } from "@/components/WatchNotice"
import { CommunityOnly } from "@/features/talents/components/CommunityOnly"
import type { OwnClearance } from "@/features/volunteers/api/volunteers"
import { NeedNotice } from "@/features/volunteers/components/NeedNotice"
import { ServiceItem } from "@/features/volunteers/components/ServiceItem"
import { useServices } from "@/features/volunteers/hooks/useVolunteers"
import { riskLabels } from "@/features/volunteers/labels"
import { useWatching } from "@/hooks/useWatching"
import { formatDate } from "@/lib/dates"

export function VolunteersPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Voluntariado"
        description="Lo que hace falta en los ministerios de la iglesia. Te ofreces y quien lidera te responde."
      />
      <WatchNotice
        desk={{
          to: "/administracion/voluntariado",
          label: "Pedir voluntarios",
        }}
      />
      <CommunityOnly>
        <Board />
      </CommunityOnly>
    </div>
  )
}

function Board() {
  const { data, error, refetch } = useServices()
  const watching = useWatching()
  return (
    <div className="space-y-8">
      {data?.need && !watching && (
        <NeedNotice need={data.need} purpose="ofrecerte a servir" />
      )}
      <QueryState
        query={{ data: data?.services, error, refetch }}
        empty="Por ahora ningún ministerio está pidiendo ayuda."
      >
        {(services) => (
          <ul className="max-w-3xl divide-y panel px-5">
            {[...services]
              .sort((a, b) => Number(!!b.status) - Number(!!a.status))
              .map((service) => (
                <ServiceItem
                  key={service.id}
                  service={service}
                  ready={!data?.need && !watching}
                />
              ))}
          </ul>
        )}
      </QueryState>
      {data && data.cleared.length > 0 && <Cleared cleared={data.cleared} />}
    </div>
  )
}

/** Whoever is written about may read it. */
function Cleared({ cleared }: { cleared: OwnClearance[] }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Tus autorizaciones</h2>
      <p className="max-w-prose text-muted-foreground">
        Tareas delicadas que un pastor te permite hacer, y lo que escribió al
        autorizarte.
      </p>
      <ul className="max-w-3xl divide-y panel px-5">
        {cleared.map(({ risk, until, basis }) => (
          <li key={risk} className="space-y-1 py-4">
            <p className="font-semibold">{riskLabels[risk]}</p>
            <p className="break-words whitespace-pre-line">{basis}</p>
            <p className="text-muted-foreground">
              Hasta el {formatDate(until)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
