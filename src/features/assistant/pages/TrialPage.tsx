import { useState } from "react"
import { useNavigate, useParams } from "react-router"
import { Block } from "@/components/Block"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { fieldClass } from "@/components/ui/field"
import { eraseTrial } from "@/features/assistant/api/assistant"
import type { TrialTurn } from "@/features/assistant/api/assistant"
import { Totals } from "@/features/assistant/components/Totals"
import { TurnReview } from "@/features/assistant/components/TurnReview"
import {
  useAssistantChange,
  useTrial,
} from "@/features/assistant/hooks/useAssistant"
import { count, dollars } from "@/features/assistant/numbers"
import { trialName, usedCompany } from "@/features/assistant/trials"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { useAuth } from "@/hooks/useAuth"
import { isTechnical } from "@/lib/people"

const filters: Record<string, [string, (turn: TrialTurn) => boolean]> = {
  all: ["Todas", () => true],
  pending: ["Sin revisar", (turn) => turn.review === "PENDING"],
  wrong: ["Por corregir", (turn) => turn.review === "WRONG"],
  company: ["Llegaron a la IA", usedCompany],
  local: ["No llegaron a la IA", (turn) => !usedCompany(turn)],
}

export function TrialPage() {
  const { account } = useAuth()
  const { id = "" } = useParams()
  return (
    <RoleOnly
      allowed={isTechnical(account)}
      denied="Solo el superadministrador ve sus pruebas."
    >
      <TrialDetail id={id} />
    </RoleOnly>
  )
}

function TrialDetail({ id }: { id: string }) {
  const { data, error, refetch } = useTrial(id)
  const [filter, setFilter] = useState("all")
  if (error && !data)
    return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  const { trial, turns } = data
  const shown = turns.filter(filters[filter][1])
  return (
    <div className="space-y-8">
      <PageHeader
        title={trialName(trial)}
        description={`Costó ${dollars.format(trial.cost)}. Revisaste ${count.format(trial.reviewed)} de ${count.format(turns.length)}.`}
        actions={<EraseTrial id={id} />}
      />
      <div className="grid items-start gap-12 *:min-w-0 xl:grid-cols-2">
        <Block title="Cómo le fue">
          <Totals totals={trial.totals} label="preguntas en esta prueba" />
        </Block>
        <Block title="Preguntas y respuestas">
          <label className="block max-w-xs space-y-2">
            <span className="font-medium">Mostrar</span>
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className={fieldClass}
            >
              {Object.entries(filters).map(([key, [name]]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          {shown.length === 0 ? (
            <p className="text-muted-foreground">No hay ninguna así.</p>
          ) : (
            <ul className="divide-y panel px-5">
              {shown.map((turn) => (
                <TurnReview key={turn.id} turn={turn} />
              ))}
            </ul>
          )}
        </Block>
      </div>
    </div>
  )
}

function EraseTrial({ id }: { id: string }) {
  const [asking, setAsking] = useState(false)
  const navigate = useNavigate()
  const erase = useAssistantChange(eraseTrial)
  return (
    <>
      <Button variant="outline" onClick={() => setAsking(true)}>
        Borrar esta prueba
      </Button>
      {asking && (
        <ConfirmPanel
          danger
          label="Borrar esta prueba"
          message="Se borran sus preguntas, sus respuestas y tus notas. No se puede deshacer. Lo que costó sigue en el gasto del mes."
          confirmLabel="Borrar"
          pendingLabel="Borrando…"
          pending={erase.isPending}
          error={erase.error}
          onConfirm={() =>
            erase.mutate(id, {
              onSuccess: () =>
                void navigate("/administracion/asistente/pruebas", {
                  replace: true,
                }),
            })
          }
          onCancel={() => setAsking(false)}
        />
      )}
    </>
  )
}
