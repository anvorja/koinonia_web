import { ChevronRight } from "lucide-react"
import { Link } from "react-router"
import type {
  EventStatus,
  ManagedEvent,
} from "@/features/publishing/api/events"
import { churchTime, formatDay, formatTime, groupByDay } from "@/lib/dates"

const statusLabels: Record<EventStatus, string> = {
  DRAFT: "Borrador, nadie más lo ve",
  PUBLISHED: "Publicado",
  CANCELLED: "Cancelado",
}

export function ManagedEventList({ events }: { events: ManagedEvent[] }) {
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
                  to={`/administracion/agenda/${event.id}`}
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
