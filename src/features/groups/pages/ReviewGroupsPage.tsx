import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { OfficialGroupItem } from "@/features/groups/components/OfficialGroupItem"
import { WaitingGroupItem } from "@/features/groups/components/WaitingGroupItem"
import {
  useOfficialGroups,
  useWaitingGroups,
} from "@/features/groups/hooks/useGroups"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { useAuth } from "@/hooks/useAuth"

export function ReviewGroupsPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Propuestas de grupos"
        description="Al aprobar una, la comunidad ve el grupo sin la dirección, y quien lo propuso queda como líder."
      />
      <RoleOnly
        allowed={account?.approvesGroups}
        denied="Tu cuenta no aprueba grupos."
      >
        <Waiting />
        <Official />
      </RoleOnly>
    </div>
  )
}

function Waiting() {
  return (
    <QueryState
      query={useWaitingGroups()}
      empty="No hay propuestas por revisar."
    >
      {(groups) => (
        <ul className="max-w-3xl divide-y rounded-2xl bg-card px-5">
          {groups.map((group) => (
            <WaitingGroupItem
              key={`${group.id}-${group.version}`}
              group={group}
            />
          ))}
        </ul>
      )}
    </QueryState>
  )
}

function Official() {
  return (
    <section className="mt-12 space-y-4">
      <h2 className="text-xl font-semibold">Grupos de la iglesia</h2>
      <QueryState
        query={useOfficialGroups()}
        empty="Todavía no hay grupos aprobados."
      >
        {(groups) => (
          <ul className="max-w-3xl divide-y rounded-2xl bg-card px-5">
            {groups.map((group) => (
              <OfficialGroupItem key={group.id} group={group} />
            ))}
          </ul>
        )}
      </QueryState>
    </section>
  )
}
