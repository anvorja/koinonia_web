import type { Church } from "@/features/welcome/api/church"

/** When the office attends, and first the days in which it will not. */
export function Office({ office }: { office: Church["office"] }) {
  return (
    <div className="space-y-4">
      {office.closures.length > 0 && (
        <ul className="space-y-3 rounded-panel bg-secondary px-5 py-4 text-secondary-foreground">
          {office.closures.map(({ text, reason }) => (
            <li key={text}>
              <p className="font-semibold">{text}</p>
              {reason && <p className="break-words">{reason}</p>}
            </li>
          ))}
        </ul>
      )}
      {office.hours.length > 0 ? (
        <dl className="divide-y panel px-5">
          {office.hours.map(({ days, time }) => (
            <div
              key={days}
              className="flex flex-wrap justify-between gap-x-6 py-4"
            >
              <dt className="font-semibold">{days}</dt>
              <dd className="text-muted-foreground tabular-nums">{time}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p>
          La secretaría todavía no ha publicado su horario. Llama o escribe
          antes de venir.
        </p>
      )}
    </div>
  )
}
