import type { Church } from "@/features/welcome/api/church"

/** When the church meets every week. */
export function Schedule({ days }: { days: Church["schedule"] }) {
  return (
    <dl className="divide-y panel px-5">
      {days.map(({ day, meetings }) => (
        <div
          key={day}
          className="grid gap-x-6 gap-y-2 py-4 sm:grid-cols-[12rem_1fr]"
        >
          <dt className="font-semibold">{day}</dt>
          {meetings.map(({ name, time }) => (
            <dd
              key={name}
              className="flex flex-wrap justify-between gap-x-6 sm:col-start-2"
            >
              <span>{name}</span>
              <span className="text-muted-foreground tabular-nums">{time}</span>
            </dd>
          ))}
        </div>
      ))}
    </dl>
  )
}
