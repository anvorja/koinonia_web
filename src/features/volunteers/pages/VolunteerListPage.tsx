import { useParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { VolunteerItem } from "@/features/volunteers/components/VolunteerItem"
import {
  useServiceDesk,
  useVolunteers,
} from "@/features/volunteers/hooks/useVolunteers"
import { useAuth } from "@/hooks/useAuth"

export function VolunteerListPage() {
  const { account } = useAuth()
  return (
    <RoleOnly
      allowed={account?.organizesService}
      denied="Tu cuenta no organiza el voluntariado."
    >
      <People />
    </RoleOnly>
  )
}

function People() {
  const { id = "" } = useParams()
  const service = useServiceDesk().data?.services.find((one) => one.id === id)
  return (
    <div className="space-y-8">
      <PageHeader
        title="Personas del servicio"
        description={service ? `${service.title}. ${service.ministry}` : ""}
      />
      <QueryState
        query={useVolunteers(id)}
        empty="Todavía nadie se ha ofrecido."
      >
        {(people) => (
          <ul className="max-w-3xl divide-y panel px-5">
            {[...people]
              .sort((a, b) => a.status.localeCompare(b.status))
              .map((volunteer) => (
                <VolunteerItem
                  key={volunteer.accountId}
                  serviceId={id}
                  volunteer={volunteer}
                  open={service?.status === "OPEN"}
                />
              ))}
          </ul>
        )}
      </QueryState>
    </div>
  )
}
