import { useParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { CommunityOnly } from "@/features/talents/components/CommunityOnly"
import { PassengerItem } from "@/features/trips/components/PassengerItem"
import { usePassengers, useTrips } from "@/features/trips/hooks/useTrips"
import { describeFree } from "@/features/trips/labels"
import { formatDay, formatTime } from "@/lib/dates"

export function PassengersPage() {
  return (
    <CommunityOnly>
      <People />
    </CommunityOnly>
  )
}

function People() {
  const { id = "" } = useParams()
  const trip = useTrips().data?.trips.find((one) => one.id === id)
  return (
    <div className="space-y-8">
      <PageHeader
        title="Personas del viaje"
        description={
          trip
            ? `${trip.event}. Sale: ${formatDay(trip.leavesAt)}, ${formatTime(trip.leavesAt)}. ${describeFree(trip.spots)}.`
            : ""
        }
      />
      <QueryState
        query={usePassengers(id)}
        empty="Todavía nadie ha pedido cupo."
      >
        {(people) => (
          <ul className="max-w-3xl divide-y panel px-5">
            {[...people]
              .sort((a, b) => a.status.localeCompare(b.status))
              .map((passenger) => (
                <PassengerItem
                  key={passenger.accountId}
                  tripId={id}
                  passenger={passenger}
                  open={trip !== undefined && !trip.ended}
                />
              ))}
          </ul>
        )}
      </QueryState>
    </div>
  )
}
