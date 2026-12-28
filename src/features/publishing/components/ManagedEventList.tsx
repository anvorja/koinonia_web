import { ChevronRight } from "lucide-react"
import { Link } from "react-router"
import type {
  EventStatus,
  ManagedEvent,
} from "@/features/publishing/api/events"
import { guestCount, hasEnded } from "@/features/publishing/guests"
import { churchTime, formatDay, formatTime, groupByDay } from "@/lib/dates"

const statusLabels: Record<EventStatus, string> = {
  DRAFT: "Borrador, nadie más lo ve",
  PUBLISHED: "Publicado",
  CANCELLED: "Cancelado",
}

/** The ones that ended are here only while they keep the list of who signed up. */
export function ManagedEventList({ events }: { events: ManagedEvent[] }) {
  const ended = events.filter(hasEnded)
  const next = events.filter((event) => !hasEnded(event))
  return (
    <div className="space-y-10">
      {next.length > 0 ? (
        <Days events={next} />
      ) : (
        <p>No hay encuentros próximos.</p>
      )}
      {ended.length > 0 && (
        <section className="space-y-5 border-t pt-8">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold">Ya terminaron</h2>
            <p className="max-w-prose text-muted-foreground">
              Puedes anotar quién vino. La lista se borra 30 días después de
              cada encuentro.
            </p>
          </div>
          <Days events={ended} />
        </section>
      )}
    </div>
  )
}

function Days({ events }: { events: ManagedEvent[] }) {
  const items = events.map((event) => ({
    ...event,
    startsAt: churchTime(event.startsAt),
  }))
  return (
    <div className="space-y-8">
      {groupByDay(items).map((day) => (
        <section
          key={day[0].id}
          className="grid gap-3 md:grid-cols-[11rem_1fr] md:gap-8"
        >
          <h2 className="text-lg font-semibold text-secondary-foreground md:pt-4">
            {formatDay(day[0].startsAt)}
          </h2>
          <ul className="divide-y rounded-2xl bg-card px-5">
            {day.map((event) => (
              <li key={event.id}>
                <Link
                  to={`/administracion/agenda/${event.id}${hasEnded(event) ? "/inscritos" : ""}`}
                  className="flex min-h-16 items-center gap-5 rounded-lg py-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <time
                    dateTime={event.startsAt}
                    className="w-24 shrink-0 font-semibold tabular-nums"
                  >
                    {formatTime(event.startsAt)}
                  </time>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg leading-snug font-semibold break-words">
                      {event.title}
                    </span>
                    <span className="block text-muted-foreground">
                      {statusLabels[event.status]}
                      {event.audience === "COMMUNITY" &&
                        ", solo para la comunidad"}
                      {(event.signUp || event.signedUp > 0) &&
                        `. ${guestCount(event)}`}
                    </span>
                  </span>
                  <ChevronRight aria-hidden className="size-5 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
