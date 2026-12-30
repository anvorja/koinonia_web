import type { AssistantPanel } from "@/features/assistant/api/assistant"
import { ModelSpend } from "@/features/assistant/components/ModelSpend"
import { count, dollars } from "@/features/assistant/numbers"
import { formatDate } from "@/lib/dates"

const SHOWN = 31
const levels: Record<AssistantPanel["level"], string> = {
  NORMAL:
    "Al llegar al tope, la IA deja de usarse hasta el mes siguiente. Las respuestas que no la necesitan siguen.",
  ALERT:
    "Atención: ya se gastó más del 70 % del mes. Desde el 85 % cada pregunta gasta menos.",
  ECONOMY:
    "Modo de ahorro: ya se gastó más del 85 % del mes y cada pregunta gasta menos.",
  CLOSED:
    "Se llegó al tope. Este mes solo se responde lo que no necesita la IA.",
}

export function Spend({ panel }: { panel: AssistantPanel }) {
  const { spent, dollars: most, days, options } = panel
  const share = Math.min(100, Math.round((spent / most) * 100))
  const titleOf = (model: string) =>
    options.find((each) => each.model === model)?.title ?? model
  return (
    <div className="space-y-6">
      <div className="space-y-3 panel px-5 py-5">
        <p className="text-3xl font-bold tabular-nums desk:text-2xl">
          {dollars.format(spent)}
        </p>
        <progress
          aria-label="Parte del tope que se ha gastado"
          value={share}
          max={100}
          className="block h-2 w-full appearance-none overflow-hidden rounded-full border-0 bg-muted [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
        />
        <p className="text-muted-foreground">
          {share} % del tope de {dollars.format(most)}. Hoy van{" "}
          {dollars.format(panel.today)}.
        </p>
        <p className="max-w-prose">{levels[panel.level]}</p>
      </div>
      <ModelSpend panel={panel} />
      {days.length === 0 ? (
        <p className="text-muted-foreground">Todavía nadie ha preguntado.</p>
      ) : (
        <div className="overflow-x-auto panel px-5">
          <table className="w-full text-left">
            <caption className="sr-only">Gasto por día</caption>
            <thead className="text-sm text-muted-foreground">
              <tr>
                <th scope="col" className="py-3 pr-4 font-medium">
                  Día
                </th>
                <th scope="col" className="py-3 pr-4 text-right font-medium">
                  Preguntas
                </th>
                <th scope="col" className="py-3 pr-4 text-right font-medium">
                  Sin respuesta
                </th>
                <th scope="col" className="py-3 text-right font-medium">
                  Costo
                </th>
              </tr>
            </thead>
            <tbody className="divide-y border-t">
              {days.slice(0, SHOWN).map((each) => (
                <tr key={each.day + each.model}>
                  <th scope="row" className="py-3 pr-4 font-normal">
                    {formatDate(each.day)}
                    <span className="block text-sm text-muted-foreground">
                      {titleOf(each.model)}
                    </span>
                  </th>
                  <td className="py-3 pr-4 text-right tabular-nums">
                    {count.format(each.questions)}
                  </td>
                  <td className="py-3 pr-4 text-right tabular-nums">
                    {count.format(each.useless)}
                  </td>
                  <td className="py-3 text-right tabular-nums">
                    {dollars.format(each.cost)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="max-w-prose text-sm text-muted-foreground">
        Lo calculamos con lo que informa cada empresa y sus precios publicados.
        La factura de la empresa es la que vale. Aquí no se ve quién preguntó ni
        qué.
      </p>
    </div>
  )
}
