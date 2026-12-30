import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { buttonVariants } from "@/components/ui/button"
import { withdrawQuestion } from "@/features/assistant/api/assistant"
import type {
  Assistant,
  SentQuestion,
} from "@/features/assistant/api/assistant"
import { Activate } from "@/features/assistant/components/Activate"
import { AskForm } from "@/features/assistant/components/AskForm"
import { TurnItem } from "@/features/assistant/components/TurnItem"
import {
  useAsking,
  useAssistant,
  useAssistantChange,
} from "@/features/assistant/hooks/useAssistant"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { useAuth } from "@/hooks/useAuth"
import { formatDay, formatTime } from "@/lib/dates"
import { isTechnical } from "@/lib/people"

export function AssistantPage() {
  const { data, error, refetch } = useAssistant()
  return (
    <div className="space-y-10">
      <PageHeader
        title="Asistente"
        description="Responde preguntas sobre Koinonía y la iglesia, solo con lo que la iglesia ya aprobó."
      />
      {error && !data ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : !data ? (
        <p role="status">Cargando…</p>
      ) : (
        <>
          {data.need === "CLOSED" && <Closed />}
          {data.need === "CONSENT" && <Activate company={data.company} />}
          {data.need === null && <Asking {...data} />}
          {data.requests.length > 0 && <Sent questions={data.requests} />}
        </>
      )}
    </div>
  )
}

function Closed() {
  return (
    <section className="max-w-prose space-y-4">
      <h2 className="text-xl font-semibold">Todavía no está abierto</h2>
      <p>Mientras tanto, el manual explica paso a paso cómo usar Koinonía.</p>
      <Link
        to="/perfil/manual"
        className={buttonVariants({ variant: "secondary" })}
      >
        Abrir el manual
      </Link>
    </section>
  )
}

function Asking({ title, company, pausedUntil }: Assistant) {
  const { account } = useAuth()
  const { turns, asking } = useAsking()
  return (
    <div className="space-y-8">
      {pausedUntil ? (
        <Paused until={pausedUntil} />
      ) : (
        <AskForm asking={asking} first={turns.length === 0} />
      )}
      <div aria-live="polite">
        {turns.length > 0 && (
          <ul aria-label="Respuestas" className="max-w-3xl divide-y panel px-5">
            {turns.map((turn) => (
              <TurnItem
                key={turn.id}
                turn={turn}
                mayForward={!isTechnical(account)}
              />
            ))}
          </ul>
        )}
      </div>
      <p className="max-w-prose text-sm text-muted-foreground">
        Solo muestra textos que la iglesia aprobó. Cuando no lo tiene claro,{" "}
        {title}, de {company}, elige cuál responde tu pregunta y puede
        equivocarse: si es importante, pregunta a una persona. Koinonía no
        guarda lo que preguntas aquí.
      </p>
    </div>
  )
}

/** Only the questions wait: whoever is in danger still finds the number here. */
function Paused({ until }: { until: string }) {
  return (
    <section role="status" className="max-w-prose space-y-3">
      <h2 className="text-xl font-semibold">El asistente está en pausa</h2>
      <p>
        Hiciste varias preguntas que no son sobre la iglesia ni sobre Koinonía.
        Lo demás de Koinonía funciona igual.
      </p>
      <p>
        Podrás volver a preguntar:{" "}
        <strong>
          {formatDay(until)}, {formatTime(until)}
        </strong>
      </p>
      <p>
        Si tú u otra persona está en peligro, llama al{" "}
        <a href="tel:123" className="font-semibold underline">
          123
        </a>
        .
      </p>
    </section>
  )
}

function Sent({ questions }: { questions: SentQuestion[] }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Lo que enviaste a la iglesia</h2>
      <ul className="max-w-3xl divide-y panel px-5">
        {questions.map((each) => (
          <SentItem key={each.id} question={each} />
        ))}
      </ul>
    </section>
  )
}

function SentItem({
  question: { id, text, answer },
}: {
  question: SentQuestion
}) {
  const withdraw = useAssistantChange(withdrawQuestion)
  return (
    <li className="space-y-3 py-5">
      <h3 className="font-semibold break-words">{text}</h3>
      {answer ? (
        <p className="max-w-prose break-words whitespace-pre-line">{answer}</p>
      ) : (
        <>
          <p className="text-muted-foreground">Todavía no te responden.</p>
          <ConfirmAction
            label="Retirar pregunta"
            message="La borramos y nadie más la lee."
            confirmLabel="Sí, retirarla"
            pendingLabel="Retirando…"
            change={withdraw}
            onConfirm={() => withdraw.mutate(id)}
          />
        </>
      )}
    </li>
  )
}
