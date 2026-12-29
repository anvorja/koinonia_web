import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledSelect, LabeledTextarea } from "@/components/ui/labeled"
import { reportIncident } from "@/features/care/api/care"
import type { CarePerson } from "@/features/care/api/care"
import { FormActions } from "@/features/care/components/FormActions"
import { useCareChange } from "@/features/care/hooks/useCare"

/** For who was visited and for who went. Whom it is about never reads it. */
export function ReportIncident({
  caseId,
  people,
}: {
  caseId: string
  people: CarePerson[]
}) {
  const [open, setOpen] = useState(false)
  const [aboutId, setAboutId] = useState("")
  const [text, setText] = useState("")
  const report = useCareChange(reportIncident)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (report.isPending) return
    report.mutate(
      { caseId, aboutId: aboutId || null, text },
      {
        onSuccess: () => {
          setOpen(false)
          setText("")
          setAboutId("")
        },
      }
    )
  }
  if (!open) {
    return (
      <div className="space-y-3">
        <Button
          variant="outline"
          onClick={() => {
            report.reset()
            setOpen(true)
          }}
        >
          Contar que algo salió mal
        </Button>
        <FormResult
          error={null}
          done={
            report.isSuccess &&
            "Gracias por contarlo. El equipo de protección ya recibió el aviso."
          }
        />
      </div>
    )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Contar que algo salió mal"
      className="max-w-xl space-y-5"
    >
      <p className="font-medium">Si estás en peligro, llama primero al 123.</p>
      <LabeledSelect
        label="¿De quién se trata?"
        value={aboutId}
        onChange={(event) => {
          setAboutId(event.target.value)
          report.reset()
        }}
      >
        <option value="">Nadie en particular</option>
        {people.map(({ id, name }) => (
          <option key={id} value={id}>
            {name ?? "Sin nombre"}
          </option>
        ))}
      </LabeledSelect>
      <LabeledTextarea
        label="¿Qué pasó?"
        maxLength={1000}
        help="Lo leen solo los pastores y el equipo de protección, nunca la persona de quien se trata."
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          report.reset()
        }}
      />
      <FormResult error={report.error} />
      <FormActions
        label={report.isPending ? "Enviando…" : "Enviar"}
        disabled={report.isPending}
        onClose={() => setOpen(false)}
      />
    </form>
  )
}
