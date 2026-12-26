import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import { answerReview } from "@/features/talents/api/talents"
import type { TalentReview } from "@/features/talents/api/talents"
import { useTalentChange } from "@/features/talents/hooks/useTalents"
import { kindLabels, talentCategoryLabels } from "@/features/talents/labels"
import { useAuth } from "@/hooks/useAuth"

export function ReviewItem({ review }: { review: TalentReview }) {
  const { account } = useAuth()
  const [accepted, setAccepted] = useState<boolean | null>(null)
  const [note, setNote] = useState("")
  const send = useTalentChange(answerReview)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (accepted !== null && !send.isPending)
      send.mutate({ id: review.id, version: review.version, accepted, note })
  }
  return (
    <li className="space-y-4 py-5 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:space-y-0 lg:gap-x-10">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold break-words">{review.title}</h2>
        <p className="break-words">
          {review.displayName ?? "Sin nombre"}, código {review.code}
        </p>
        <p className="text-muted-foreground">
          {kindLabels[review.kind]}. {talentCategoryLabels[review.category]}.
        </p>
        {review.description && (
          <p className="max-w-prose break-words">{review.description}</p>
        )}
      </div>
      {review.code === account?.code ? (
        <p className="text-muted-foreground lg:max-w-60">
          Es tuyo: lo debe revisar otra persona.
        </p>
      ) : accepted === null ? (
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => setAccepted(true)}>
            Comprobado
          </Button>
          <Button variant="outline" onClick={() => setAccepted(false)}>
            No se pudo comprobar
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4 lg:w-96">
          <LabeledTextarea
            label={accepted ? "¿Qué documento viste?" : "¿Por qué no se pudo?"}
            autoFocus
            maxLength={500}
            value={note}
            help={
              accepted
                ? "Escribe cuál es y quién lo expidió, sin el número. Queda como constancia y la persona no lo lee."
                : "La persona lo leerá."
            }
            onChange={(event) => {
              setNote(event.target.value)
              send.reset()
            }}
          />
          <FormResult error={send.error} />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={send.isPending}>
              {send.isPending ? "Guardando…" : "Guardar"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setAccepted(null)
                send.reset()
              }}
            >
              Volver
            </Button>
          </div>
        </form>
      )}
    </li>
  )
}
