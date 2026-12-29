import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput, LabeledTextarea } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import {
  answerEmergency,
  forgetAnswer,
} from "@/features/emergency/api/emergency"
import type { Need, OpenEmergency } from "@/features/emergency/api/emergency"
import { Choices } from "@/features/emergency/components/Choices"
import { useEmergencyChange } from "@/features/emergency/hooks/useEmergency"
import { countPeople, listNeeds, needLabels } from "@/features/emergency/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"

/** Only if the person wants. Nobody in the community reads it. */
export function OwnAnswer({ emergency }: { emergency: OpenEmergency }) {
  const [open, setOpen] = useState<"well" | "help" | null>(null)
  const forget = useEmergencyChange(forgetAnswer)
  const { answer, coming } = emergency
  if (open) {
    return (
      <AnswerForm
        emergency={emergency}
        well={open === "well"}
        onClose={() => setOpen(null)}
      />
    )
  }
  return (
    <section className="space-y-3">
      <h3 className="text-lg font-semibold">
        {answer ? "Tu respuesta" : "¿Cómo estás?"}
      </h3>
      {answer ? (
        <div className="space-y-1">
          <p className="font-medium">
            {answer.well ? "Estoy bien" : "Necesito ayuda"},{" "}
            {countPeople(answer.people)}
          </p>
          {!answer.well && <p>{listNeeds(answer.needs)}</p>}
          {answer.place && <p className="break-words">{answer.place}</p>}
          {answer.note && <p className="break-words">{answer.note}</p>}
          {!answer.well && (
            <p role="status">
              {answer.helped
                ? "Ya te ayudaron. Si necesitas algo más, cambia tu respuesta."
                : coming
                  ? "Ya hay personas que aceptaron ir a ayudarte."
                  : "La iglesia ya lo sabe. Te avisamos cuando alguien vaya."}
            </p>
          )}
        </div>
      ) : (
        <p className="max-w-prose">
          Es voluntario. Lo ven solo los pastores y las personas que ellos
          autorizan. La comunidad nunca ve quién pidió ayuda.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button
          variant={answer ? "outline" : "go"}
          onClick={() => setOpen("well")}
        >
          Estoy bien
        </Button>
        <Button
          variant={answer ? "outline" : "default"}
          onClick={() => setOpen("help")}
        >
          {answer && !answer.well
            ? "Cambiar lo que necesito"
            : "Necesito ayuda"}
        </Button>
        {answer && (
          <ConfirmAction
            label="Borrar mi respuesta"
            message="Borramos lo que escribiste. Si alguien iba a ayudarte, le avisamos que no vaya."
            confirmLabel="Sí, borrarla"
            pendingLabel="Borrando…"
            change={forget}
            onConfirm={() => forget.mutate(emergency.id)}
          />
        )}
      </div>
    </section>
  )
}

function AnswerForm({
  emergency: { id, answer },
  well,
  onClose,
}: {
  emergency: OpenEmergency
  well: boolean
  onClose: () => void
}) {
  const [people, setPeople] = useState(String(answer?.people ?? 1))
  const [needs, setNeeds] = useState<Need[]>(answer?.needs ?? [])
  const [place, setPlace] = useState(answer?.place ?? "")
  const [note, setNote] = useState(answer?.note ?? "")
  const save = useEmergencyChange(answerEmergency)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (save.isPending) return
    save.mutate(
      {
        id,
        well,
        people: Number(people),
        needs: well ? [] : needs,
        place: well ? "" : place,
        note: well ? "" : note,
      },
      { onSuccess: onClose }
    )
  }
  return (
    <form
      onSubmit={submit}
      onChange={() => save.reset()}
      noValidate
      aria-label={well ? "Estoy bien" : "Necesito ayuda"}
      className="max-w-xl space-y-5"
    >
      <h3 className="text-lg font-semibold">
        {well ? "Estoy bien" : "Necesito ayuda"}
      </h3>
      {!well && (
        <Choices
          legend="¿Qué necesitas?"
          labels={needLabels}
          value={needs}
          onChange={setNeeds}
        />
      )}
      <LabeledInput
        label="¿Cuántas personas están contigo?"
        help="Cuéntate a ti y a los menores que te acompañan."
        type="number"
        inputMode="numeric"
        min={1}
        max={50}
        value={people}
        onChange={(event) => setPeople(event.target.value)}
      />
      {!well && (
        <>
          <LabeledInput
            label="¿Dónde estás?"
            help="Dirección, piso y algo que ayude a encontrarte. Solo lo ve quien va a ayudarte y quien dirige la emergencia."
            maxLength={200}
            autoComplete="street-address"
            value={place}
            onChange={(event) => setPlace(event.target.value)}
          />
          <LabeledTextarea
            label="Algo más (opcional)"
            help="No escribas diagnósticos."
            rows={3}
            maxLength={300}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </>
      )}
      <FormResult error={save.error} />
      <FormActions
        label={save.isPending ? "Enviando…" : "Enviar"}
        disabled={
          save.isPending || !Number(people) || (!well && needs.length === 0)
        }
        onClose={onClose}
      />
    </form>
  )
}
