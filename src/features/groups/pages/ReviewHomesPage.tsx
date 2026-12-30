import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { OfferedHomeItem } from "@/features/groups/components/OfferedHomeItem"
import { useHomeDesk } from "@/features/groups/hooks/useHomes"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { useAuth } from "@/hooks/useAuth"

export function ReviewHomesPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Casas ofrecidas"
        description="Personas que ofrecen su casa para reuniones. Un pastor aprueba cada una. Aquí no está la dirección."
      />
      <RoleOnly
        allowed={account?.approvesGroups}
        denied="Tu cuenta no revisa casas."
      >
        <Desk />
      </RoleOnly>
    </div>
  )
}

const order = { WAITING: 0, APPROVED: 1, RETURNED: 2 }

function Desk() {
  const { data, error, refetch } = useHomeDesk()
  return (
    <div className="space-y-5">
      {data && !data.decides && (
        <p className="max-w-prose">
          Puedes verlas. Aprobarlas le corresponde a un pastor.
        </p>
      )}
      <QueryState
        query={{
          data: data?.offers.toSorted(
            (one, other) => order[one.offer.status] - order[other.offer.status]
          ),
          error,
          refetch,
        }}
        empty="Nadie ha ofrecido su casa todavía."
      >
        {(homes) => (
          <ul className="max-w-3xl divide-y panel px-5">
            {homes.map((home) => (
              <OfferedHomeItem
                key={`${home.id}-${home.offer.version}`}
                home={home}
                decides={data?.decides ?? false}
              />
            ))}
          </ul>
        )}
      </QueryState>
    </div>
  )
}
