import { cn } from "cn"
import type { ChurchEvent } from "@/features/agenda/api/events"
import { SignUp } from "@/features/agenda/components/SignUp"
import { formatDay, formatTime, groupByDay } from "@/lib/dates"

export function EventList({ events }: { events: ChurchEvent[] }) {
  return (
    <div className="space-y-8">
      {groupByDay(events).map((day) => (
        <section
          key={day[0].id}
          className="grid gap-3 md:grid-cols-[11rem_1fr] md:gap-8"
        >
          <h3 className="text-lg font-semibold text-secondary-foreground md:pt-4">
            {formatDay(day[0].startsAt)}
          </h3>
          <ul className="divide-y rounded-2xl bg-card px-5">
            {day.map((event) => (
              <li key={event.id} className="flex gap-5 py-4">
                <time
                  dateTime={event.startsAt}
                  className="w-24 shrink-0 pt-0.5 font-semibold tabular-nums"
                >
                  {formatTime(event.startsAt)}
                </time>
                <div className="min-w-0 space-y-1">
                  {event.cancelled && (
                    <p className="font-semibold text-destructive">Cancelado</p>
                  )}
                  <p
                    className={cn(
                      "text-lg leading-snug font-semibold break-words",
                      event.cancelled && "text-muted-foreground line-through"
                    )}
                  >
                    {event.title}
                  </p>
                  {event.place && (
                    <p className="text-muted-foreground">{event.place}</p>
                  )}
                  {event.description && (
                    <p className="max-w-prose">{event.description}</p>
                  )}
                  {event.audience === "COMMUNITY" && (
                    <p className="text-sm font-medium text-secondary-foreground">
                      Solo para la comunidad
                    </p>
                  )}
                  <SignUp event={event} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
