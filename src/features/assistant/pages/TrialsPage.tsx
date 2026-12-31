import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { finishTrial } from "@/features/assistant/api/assistant"
import type { Trial } from "@/features/assistant/api/assistant"
import {
  useAssistantChange,
  useTrials,
} from "@/features/assistant/hooks/useAssistant"
import { count, dollars } from "@/features/assistant/numbers"
import { askedIn, trialName } from "@/features/assistant/trials"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { useAuth } from "@/hooks/useAuth"
import { isTechnical } from "@/lib/people"

export function TrialsPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Pruebas del asistente"
        description="Lo que preguntaste en modo de prueba. Cada día queda aparte, con sus propias cantidades."
      />
      <RoleOnly
        allowed={isTechnical(account)}
        denied="Solo el superadministrador ve sus pruebas."
      >
        <Trials />
      </RoleOnly>
    </div>
  )
}

function Trials() {
  const query = useTrials()
  const finish = useAssistantChange(finishTrial)
  return (
    <div className="max-w-4xl space-y-6">
      {query.data?.some((each) => each.endedAt === null) && (
        <div className="space-y-3">
          <Button
            variant="outline"
            disabled={finish.isPending}
            onClick={() => finish.mutate(undefined)}
          >
            Empezar otra prueba
          </Button>
          <p className="max-w-prose text-muted-foreground">
            Tu próxima pregunta abrirá una prueba nueva, sin esperar a mañana.
          </p>
          <FormResult error={finish.error} />
        </div>
      )}
      <QueryState
        query={query}
        empty="Todavía no hay pruebas. Enciende «Modo de prueba» y pregunta en «Asistente»."
      >
        {(trials) => (
          <ul className="divide-y panel px-5">
            {trials.map((trial) => (
              <TrialItem key={trial.id} trial={trial} />
            ))}
          </ul>
        )}
      </QueryState>
    </div>
  )
}

function TrialItem({ trial }: { trial: Trial }) {
  const asked = askedIn(trial)
  return (
    <li className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <Link
        to={`/administracion/asistente/pruebas/${trial.id}`}
        className="font-medium underline-offset-4 hover:underline"
      >
        {trialName(trial)}
      </Link>
      <p className="text-muted-foreground tabular-nums">
        {count.format(asked)} {asked === 1 ? "pregunta" : "preguntas"}
        {", "}
        {dollars.format(trial.cost)}
        {trial.wrong > 0 && `, ${count.format(trial.wrong)} por corregir`}
      </p>
    </li>
  )
}
