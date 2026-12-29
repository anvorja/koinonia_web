import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import { answerQuestion } from "@/features/assistant/api/assistant"
import type { ReceivedQuestion } from "@/features/assistant/api/assistant"
import {
  useAssistantChange,
  useQuestions,
} from "@/features/assistant/hooks/useAssistant"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { useAuth } from "@/hooks/useAuth"
import { dayOf, formatDate } from "@/lib/dates"

export function QuestionsPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Preguntas"
        description="Lo que el asistente no supo responder y la persona quiso enviarles. Se borra 90 días después de responder."
      />
      <RoleOnly
        allowed={account?.attendsNeeds}
        denied="Solo los pastores y la secretaría responden las preguntas."
      >
        <Desk />
      </RoleOnly>
    </div>
  )
}

function Desk() {
  const { data, error, refetch } = useQuestions()
  if (error && !data)
    return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  if (data.length === 0)
    return (
      <p className="panel px-5 py-6 text-muted-foreground">
        No hay preguntas por responder.
      </p>
    )
  return (
    <ul className="max-w-3xl divide-y panel px-5">
      {data.map((each) => (
        <Item key={each.id} question={each} />
      ))}
    </ul>
  )
}

function Item({
  question: { id, name, text, answer, createdAt, version },
}: {
  question: ReceivedQuestion
}) {
  const [words, setWords] = useState("")
  const change = useAssistantChange(answerQuestion)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!change.isPending) change.mutate({ id, answer: words.trim(), version })
  }
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold break-words">{text}</h2>
        <p className="text-muted-foreground">
          {name ?? "Alguien de la comunidad"}, el {formatDate(dayOf(createdAt))}
        </p>
      </div>
      {answer ? (
        <p className="max-w-prose break-words whitespace-pre-line">
          Respuesta: {answer}
        </p>
      ) : (
        <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
          <LabeledTextarea
            label="Tu respuesta"
            help="Le llega un aviso. Después no se puede cambiar."
            rows={3}
            maxLength={1000}
            value={words}
            onChange={(event) => {
              setWords(event.target.value)
              change.reset()
            }}
          />
          <FormResult error={change.error} />
          <Button
            type="submit"
            disabled={change.isPending || words.trim().length < 2}
          >
            {change.isPending ? "Enviando…" : "Responder"}
          </Button>
        </form>
      )}
    </li>
  )
}
