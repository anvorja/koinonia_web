import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { ReportLink } from "@/features/learning/components/ReportLink"
import { answerApplication } from "@/features/market/api/market"
import type { ReceivedApplication } from "@/features/market/api/market"
import { useMarketChange, useReceived } from "@/features/market/hooks/useMarket"

export function ReceivedList({ id }: { id: string }) {
  const { data, error, refetch } = useReceived(id)
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  return (
    <ul aria-label="Postulaciones" className="max-w-xl divide-y border-y">
      {data.map((each) => (
        <Received key={`${each.id}-${each.status}`} application={each} />
      ))}
    </ul>
  )
}

function Received({ application }: { application: ReceivedApplication }) {
  const [chosen, setChosen] = useState<boolean | null>(null)
  const { name, phone, status, reply } = application
  return (
    <li className="space-y-3 py-4">
      <p className="font-semibold break-words">{name}</p>
      <p className="break-words whitespace-pre-line">{application.message}</p>
      {phone && (
        <p>
          Teléfono:{" "}
          <a href={`tel:${phone}`} className="font-medium underline">
            {phone}
          </a>
        </p>
      )}
      {status !== "SENT" && (
        <p className="font-medium break-words">
          {status === "CHOSEN" ? "Te interesa." : "No sigue en el proceso."}
          {reply && ` Le escribiste: ${reply}`}
        </p>
      )}
      {chosen !== null ? (
        <Answer
          application={application}
          chosen={chosen}
          onClose={() => setChosen(null)}
        />
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          {status === "SENT" && (
            <Button
              variant="go"
              aria-label={`Me interesa ${name}`}
              onClick={() => setChosen(true)}
            >
              Me interesa
            </Button>
          )}
          {status !== "DECLINED" && (
            <Button
              variant="outline"
              aria-label={`No seguir con ${name}`}
              onClick={() => setChosen(false)}
            >
              No seguir
            </Button>
          )}
          <ReportLink id={application.accountId} name={name} />
        </div>
      )}
    </li>
  )
}

function Answer({
  application,
  chosen,
  onClose,
}: {
  application: ReceivedApplication
  chosen: boolean
  onClose: () => void
}) {
  const [reply, setReply] = useState("")
  const answer = useMarketChange(answerApplication)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (answer.isPending) return
    answer.mutate(
      { id: application.id, chosen, reply: reply.trim() || null },
      { onSuccess: onClose }
    )
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <LabeledTextarea
        label={`Mensaje para ${application.name} (opcional)`}
        help={
          chosen
            ? "Cuéntale cómo sigue el proceso."
            : "Dejas de ver su teléfono, y esto no se puede deshacer."
        }
        rows={3}
        maxLength={300}
        value={reply}
        onChange={(event) => {
          setReply(event.target.value)
          answer.reset()
        }}
      />
      <FormResult error={answer.error} />
      <FormActions
        label={
          answer.isPending ? "Enviando…" : chosen ? "Me interesa" : "No seguir"
        }
        disabled={answer.isPending}
        onClose={onClose}
      />
    </form>
  )
}
