import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledSelect, LabeledTextarea } from "@/components/ui/labeled"
import type { RequestKind } from "@/features/people/api/people"
import { useAskAboutData } from "@/features/people/hooks/usePeopleData"
import { requestLabels } from "@/features/people/labels"

export function AskAboutDataForm() {
  const [kind, setKind] = useState<RequestKind>("CORRECTION")
  const [message, setMessage] = useState("")
  const ask = useAskAboutData()
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!ask.isPending)
      ask.mutate({ kind, message }, { onSuccess: () => setMessage("") })
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-md space-y-5">
      <LabeledSelect
        label="¿Qué necesitas?"
        value={kind}
        onChange={(event) => setKind(event.target.value as RequestKind)}
      >
        {Object.entries(requestLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </LabeledSelect>
      <LabeledTextarea
        label="Cuéntanos"
        maxLength={500}
        value={message}
        help="Por ejemplo: «Me bauticé el 2 de diciembre, no el 25 de noviembre»."
        onChange={(event) => {
          setMessage(event.target.value)
          ask.reset()
        }}
      />
      <Button type="submit" variant="outline" disabled={ask.isPending}>
        {ask.isPending ? "Enviando…" : "Enviar solicitud"}
      </Button>
      <FormResult
        error={ask.error}
        done={ask.isSuccess && "Enviada. Verás la respuesta aquí."}
      />
    </form>
  )
}
