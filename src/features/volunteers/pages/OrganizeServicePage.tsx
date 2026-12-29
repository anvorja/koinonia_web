import { useState } from "react"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { OrganizedServiceItem } from "@/features/volunteers/components/OrganizedServiceItem"
import { ServiceForm } from "@/features/volunteers/components/ServiceForm"
import { useServiceDesk } from "@/features/volunteers/hooks/useVolunteers"
import { useAuth } from "@/hooks/useAuth"

export function OrganizeServicePage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Pedir voluntarios"
        description="Di qué hace falta en tu ministerio y acepta a quienes se ofrecen."
      />
      <RoleOnly
        allowed={account?.organizesService}
        denied="Tu cuenta no organiza el voluntariado."
      >
        <Desk />
      </RoleOnly>
    </div>
  )
}

function Desk() {
  const { data, error, refetch } = useServiceDesk()
  const [writing, setWriting] = useState(false)
  if (data?.ministries.length === 0) {
    return (
      <p className="max-w-prose panel px-5 py-6">
        Todavía no hay ministerios. Se crean en «Grupos, ministerios y
        sectores».
      </p>
    )
  }
  return (
    <div className="space-y-8">
      {data &&
        (writing ? (
          <ServiceForm
            ministries={data.ministries}
            onClose={() => setWriting(false)}
          />
        ) : (
          <Button variant="go" onClick={() => setWriting(true)}>
            Pedir voluntarios
          </Button>
        ))}
      <QueryState
        query={{ data: data?.services, error, refetch }}
        empty="Todavía no has pedido voluntarios."
      >
        {(services) => (
          <ul className="max-w-3xl divide-y panel px-5">
            {[...services]
              .sort(
                (a, b) =>
                  Number(b.status === "OPEN") - Number(a.status === "OPEN")
              )
              .map((service) => (
                <OrganizedServiceItem
                  key={`${service.id}-${service.version}`}
                  service={service}
                  ministries={data?.ministries ?? []}
                />
              ))}
          </ul>
        )}
      </QueryState>
    </div>
  )
}
