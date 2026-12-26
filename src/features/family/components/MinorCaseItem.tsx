import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import {
  confirmMinor,
  endMinor,
  rejectMinor,
} from "@/features/family/api/family"
import type { MinorCase, MinorReview } from "@/features/family/api/family"
import {
  useFamilyChange,
  useMinorReview,
} from "@/features/family/hooks/useFamily"
import { minorTieLabels } from "@/features/family/labels"
import { formatDate } from "@/lib/dates"

type Step = "confirm" | "reject" | "end"

export function MinorCaseItem({ found }: { found: MinorCase }) {
  const [step, setStep] = useState<Step | null>(null)
  const close = () => setStep(null)
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">{found.legalName}</h3>
        <p>Nació el {formatDate(found.birthDate)}</p>
        <p className="break-words">
          {found.adultName ?? "Sin nombre"}, código {found.adultCode}
        </p>
        <p className="text-muted-foreground">
          {found.status === "OPEN" ? "Dice ser: " : "Es: "}
          {minorTieLabels[found.kind]}
        </p>
      </div>
      {found.self ? (
        <p className="text-muted-foreground">
          Es tuyo: lo debe revisar otra persona.
        </p>
      ) : step === "confirm" ? (
        <ConfirmStep id={found.id} onClose={close} />
      ) : step ? (
        <ReasonStep found={found} onClose={close} />
      ) : found.status === "OPEN" ? (
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => setStep("confirm")}>
            Vi el documento
          </Button>
          <Button variant="outline" onClick={() => setStep("reject")}>
            No se pudo confirmar
          </Button>
        </div>
      ) : (
        <Button variant="outline" onClick={() => setStep("end")}>
          Terminar representación
        </Button>
      )}
    </li>
  )
}

function ConfirmStep({ id, onClose }: { id: string; onClose: () => void }) {
  const review = useMinorReview(id)
  if (review.data) return <ConfirmForm review={review.data} onClose={onClose} />
  if (review.error)
    return (
      <ErrorNotice error={review.error} onRetry={() => void review.refetch()} />
    )
  return <p role="status">Buscando su ficha…</p>
}

const NEW = "new"

function ConfirmForm({
  review: { found, similar },
  onClose,
}: {
  review: MinorReview
  onClose: () => void
}) {
  // With similar records, someone has to choose. Nothing comes chosen.
  const [record, setRecord] = useState(similar.length > 0 ? "" : NEW)
  const [note, setNote] = useState("")
  const send = useFamilyChange(confirmMinor)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (record && !send.isPending)
      send.mutate({
        id: found.id,
        recordId: record === NEW ? null : record,
        note,
        version: found.version,
        anyway: similar.length > 0,
      })
  }
  const options = [
    ...similar.map((each) => ({
      value: each.id,
      title: each.legalName,
      text: [
        each.birthDate && `Nació el ${formatDate(each.birthDate)}.`,
        each.attendingSince &&
          `Asiste desde el ${formatDate(each.attendingSince)}.`,
      ]
        .filter(Boolean)
        .join(" "),
    })),
    { value: NEW, title: "Ninguna es", text: "Crearemos una ficha nueva." },
  ]
  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-5">
      {similar.length > 0 ? (
        <fieldset className="space-y-1">
          <legend className="font-medium">¿Ya tiene ficha?</legend>
          {options.map(({ value, title, text }) => (
            <label
              key={value}
              className="flex min-h-12 cursor-pointer items-center gap-3 py-2"
            >
              <input
                type="radio"
                name={`record-${found.id}`}
                checked={record === value}
                onChange={() => setRecord(value)}
                className="size-6 shrink-0 accent-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              />
              <span>
                <span className="block font-medium break-words">{title}</span>
                <span className="block text-muted-foreground">{text}</span>
              </span>
            </label>
          ))}
        </fieldset>
      ) : (
        <p>No tiene ficha. Al confirmar se crea con estos datos.</p>
      )}
      <LabeledTextarea
        label="¿Qué documento viste?"
        help="Escribe cuál es y quién lo expidió, sin el número. Queda como constancia y el adulto no lo lee."
        maxLength={500}
        value={note}
        onChange={(event) => {
          setNote(event.target.value)
          send.reset()
        }}
      />
      <FormResult error={send.error} />
      <div className="flex flex-wrap gap-3">
        <Button
          type="submit"
          disabled={send.isPending || !record || !note.trim()}
        >
          {send.isPending ? "Guardando…" : "Confirmar"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}

/** Why it is not confirmed, or why it ends. */
function ReasonStep({
  found: { id, status, version },
  onClose,
}: {
  found: MinorCase
  onClose: () => void
}) {
  const [reason, setReason] = useState("")
  const reject = useFamilyChange(rejectMinor)
  const end = useFamilyChange(endMinor)
  const rejecting = status === "OPEN"
  const send = rejecting ? reject : end
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (send.isPending) return
    if (rejecting) reject.mutate({ id, reason, version })
    else end.mutate({ id, reason })
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-5">
      <LabeledTextarea
        label={rejecting ? "¿Por qué no se pudo?" : "¿Por qué termina?"}
        help={
          rejecting
            ? "El adulto lo leerá."
            : "Por ejemplo: cambió la custodia. Queda como constancia y el adulto deja de ver la ficha enseguida."
        }
        autoFocus
        maxLength={500}
        value={reason}
        onChange={(event) => {
          setReason(event.target.value)
          send.reset()
        }}
      />
      <FormResult error={send.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={send.isPending || !reason.trim()}>
          {send.isPending
            ? "Guardando…"
            : rejecting
              ? "Guardar"
              : "Terminar representación"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
