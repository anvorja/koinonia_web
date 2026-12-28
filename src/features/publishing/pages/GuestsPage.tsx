import { Check } from "lucide-react"
import { useParams } from "react-router"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import type { Guest } from "@/features/publishing/api/events"
import { AgendaEditorOnly } from "@/features/publishing/components/AgendaEditorOnly"
import { hasStarted } from "@/features/publishing/guests"
import {
  useGuests,
  useManagedEvents,
  useMarkGuest,
} from "@/features/publishing/hooks/usePublishing"
import { churchTime, formatDay, formatTime } from "@/lib/dates"

export function GuestsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Inscritos"
        description="Solo la oficina ve esta lista. No la copies ni la compartas."
      />
      <AgendaEditorOnly>
        <Guests />
      </AgendaEditorOnly>
    </div>
  )
}

function Guests() {
  const { id = "" } = useParams()
  const event = useManagedEvents().data?.find((each) => each.id === id)
  const receiving =
    event !== undefined && event.status === "PUBLISHED" && hasStarted(event)
  return (
    <div className="max-w-3xl space-y-5">
      {event && (
        <div className="space-y-1">
          <h2 className="text-xl font-semibold break-words">{event.title}</h2>
          <p>
            {formatDay(churchTime(event.startsAt))},{" "}
            {formatTime(churchTime(event.startsAt))}
          </p>
          {!receiving && event.status === "PUBLISHED" && (
            <p className="text-muted-foreground">
              Cuando empiece, aquí podrás marcar quién vino.
            </p>
          )}
        </div>
      )}
      <QueryState query={useGuests(id)} empty="Todavía nadie se ha inscrito.">
        {(guests) => (
          <>
            <p className="font-medium">
              {guests.length === 1
                ? "1 persona inscrita"
                : `${guests.length} personas inscritas`}
              {receiving &&
                `, ${guests.filter(({ came }) => came).length} marcadas con «Vino»`}
            </p>
            <ul className="divide-y rounded-2xl bg-card px-5">
              {guests.map((guest) => (
                <GuestItem
                  key={guest.accountId}
                  eventId={id}
                  guest={guest}
                  receiving={receiving}
                />
              ))}
            </ul>
          </>
        )}
      </QueryState>
    </div>
  )
}

function GuestItem({
  eventId,
  guest: { accountId, name, code, came },
  receiving,
}: {
  eventId: string
  guest: Guest
  receiving: boolean
}) {
  const mark = useMarkGuest(eventId)
  return (
    <li className="space-y-3 py-4">
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 font-semibold break-words">
          {name ?? "Sin nombre"}
          <span className="block font-normal text-muted-foreground">
            Código {code}
          </span>
        </p>
        {receiving && (
          <Button
            variant={came ? "secondary" : "outline"}
            aria-pressed={came === true}
            aria-label={`Vino ${name ?? code}`}
            disabled={mark.isPending}
            onClick={() =>
              mark.mutate({ id: eventId, accountId, came: came ? null : true })
            }
          >
            {came && <Check aria-hidden />}
            Vino
          </Button>
        )}
      </div>
      <FormResult error={mark.error} />
    </li>
  )
}
