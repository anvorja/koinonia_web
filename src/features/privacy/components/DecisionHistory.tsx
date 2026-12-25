import type { Decision } from "@/features/privacy/api/privacy"
import { purposes } from "@/features/privacy/purposes"
import { dayOf, formatDate, formatTime } from "@/lib/dates"

export function DecisionHistory({ history }: { history: Decision[] }) {
  if (history.length === 0) return null
  return (
    <details className="max-w-prose">
      <summary className="min-h-12 cursor-pointer rounded-lg py-3 text-lg font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        Historial de tus decisiones
      </summary>
      <ul className="divide-y">
        {history.map((event) => (
          <li key={`${event.purpose}-${event.at}`} className="py-3">
            <p className="font-medium">
              {event.granted ? "Activaste" : "Desactivaste"} «
              {purposes[event.purpose].title}»
            </p>
            <p className="text-muted-foreground">
              {formatDate(dayOf(event.at))}, {formatTime(event.at)}, desde{" "}
              {event.origin === "WEB" ? "la web" : "la aplicación"}. Política,
              versión {event.policyVersion}.
            </p>
          </li>
        ))}
      </ul>
    </details>
  )
}
