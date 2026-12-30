import type { AssistantPanel } from "@/features/assistant/api/assistant"
import { count } from "@/features/assistant/numbers"

const REFUSED = [
  "OUT_OF_SCOPE",
  "MIXED_INTENT",
  "SENSITIVE_INFORMATION",
  "PROMPT_INJECTION",
  "PROFANITY",
  "SEXUAL_CONTENT",
]

/** How the questions of the last month ended. Nobody can be told apart here. */
export function Guarding({ totals }: { totals: AssistantPanel["totals"] }) {
  const of = (...kinds: string[]) =>
    totals
      .filter((each) => kinds.includes(each.what))
      .reduce((all, each) => all + each.amount, 0)
  const asked = of("ASKED")
  const byCompany = of("COMPANY")
  const rows: [string, number | string][] = [
    ["Respondidas sin usar la IA", of("KNOWN")],
    ["Repetidas, sin volver a pagar", of("REMEMBERED")],
    ["Enviadas a la IA", byCompany],
    ["Saludos y conversación, sin usar la IA", of("SMALL_TALK")],
    ["Rechazadas antes de la IA", of(...REFUSED)],
    ["Intentos de manipularlo", of("PROMPT_INJECTION")],
    ["Groserías y ofensas", of("PROFANITY")],
    ["Contenido sexual", of("SEXUAL_CONTENT")],
    ["Preguntas por datos de personas", of("SENSITIVE_INFORMATION")],
    ["Enviadas a hablar con un pastor", of("ADVICE")],
    ["No se entendieron", of("AMBIGUOUS")],
    ["Frenadas por ser muchas seguidas", of("LIMITED")],
    ["Pausas", of("PAUSED")],
    ["Intentos durante una pausa", of("BLOCKED")],
    ["Fallos de la empresa", of("COMPANY_FAILED")],
    [
      "Tiempo promedio de la IA",
      byCompany
        ? `${count.format(Math.round(of("COMPANY_TIME") / byCompany / 100) / 10)} s`
        : "Sin datos",
    ],
  ]
  return (
    <div className="space-y-3">
      <div className="panel px-5 py-5">
        <p className="text-3xl font-bold tabular-nums desk:text-2xl">
          {count.format(asked)}
        </p>
        <p className="text-muted-foreground">
          preguntas en los últimos 30 días
        </p>
        <dl className="mt-4 grid gap-x-8 sm:grid-cols-2">
          {rows.map(([name, value]) => (
            <div
              key={name}
              className="flex items-baseline justify-between gap-4 border-t py-2.5"
            >
              <dt>{name}</dt>
              <dd className="font-semibold tabular-nums">
                {typeof value === "number" ? count.format(value) : value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="max-w-prose text-sm text-muted-foreground">
        Son solo cantidades. No se guarda qué escribió cada persona.
      </p>
    </div>
  )
}
