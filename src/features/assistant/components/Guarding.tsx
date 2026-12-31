import { useState } from "react"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { Button } from "@/components/ui/button"
import { restartTotals } from "@/features/assistant/api/assistant"
import type { AssistantPanel } from "@/features/assistant/api/assistant"
import { Totals } from "@/features/assistant/components/Totals"
import { useAssistantChange } from "@/features/assistant/hooks/useAssistant"
import { dayAhead, dayOf, formatDate, formatTime } from "@/lib/dates"

const SHOWN = 30

/** How the questions of the church ended. The trials are counted apart. */
export function Guarding({ panel }: { panel: AssistantPanel }) {
  const [asking, setAsking] = useState(false)
  const restart = useAssistantChange(restartTotals)
  const restarted = panel.countedSince
  const since =
    restarted && dayOf(restarted) > dayAhead(-SHOWN) ? restarted : null
  return (
    <div className="space-y-4">
      <Totals
        totals={panel.totals}
        label={
          since
            ? `preguntas desde el ${formatDate(dayOf(since))}, ${formatTime(since)}`
            : `preguntas en los últimos ${SHOWN} días`
        }
      />
      <p className="max-w-prose text-sm text-muted-foreground">
        Son solo cantidades. No se guarda qué escribió cada persona. Lo que
        preguntas en modo de prueba se cuenta en «Pruebas».
      </p>
      <Button variant="outline" onClick={() => setAsking(true)}>
        Poner en ceros
      </Button>
      {asking && (
        <ConfirmPanel
          label="Poner en ceros"
          message="Estas cantidades vuelven a contar desde ahora y no podrás ver las de antes. No cambian el gasto, el tope, los límites ni las pausas."
          confirmLabel="Poner en ceros"
          pendingLabel="Un momento…"
          pending={restart.isPending}
          error={restart.error}
          onConfirm={() =>
            restart.mutate(undefined, { onSuccess: () => setAsking(false) })
          }
          onCancel={() => setAsking(false)}
        />
      )}
    </div>
  )
}
