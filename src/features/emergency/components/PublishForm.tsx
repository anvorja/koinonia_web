import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Check } from "@/components/ui/check"
import { LabeledInput, LabeledTextarea } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { publishBulletin } from "@/features/emergency/api/emergency"
import { useEmergencyChange } from "@/features/emergency/hooks/useEmergency"

export function PublishForm({
  id,
  onClose,
}: {
  id: string
  onClose: () => void
}) {
  const [text, setText] = useState("")
  const [official, setOfficial] = useState(false)
  const [source, setSource] = useState("")
  const [link, setLink] = useState("")
  const [tellAll, setTellAll] = useState(false)
  const publish = useEmergencyChange(publishBulletin)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!publish.isPending)
      publish.mutate(
        { id, text, official, source, link, tellAll },
        { onSuccess: onClose }
      )
  }
  return (
    <form
      onSubmit={submit}
      onChange={() => publish.reset()}
      noValidate
      aria-label="Publicar un mensaje"
      className="max-w-xl space-y-5"
    >
      <LabeledTextarea
        label="Mensaje"
        help="Lo lee toda la comunidad. No nombres a quien pidió ayuda."
        maxLength={600}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <Check
        label="Es de una entidad oficial"
        help="Márcalo solo si lo leíste en su canal oficial."
        checked={official}
        onChange={setOfficial}
      />
      {official && (
        <>
          <LabeledInput
            label="Qué entidad"
            help="Por ejemplo: Bomberos de Cali."
            maxLength={80}
            value={source}
            onChange={(event) => setSource(event.target.value)}
          />
          <LabeledInput
            label="Enlace (opcional)"
            help="Debe empezar por https://"
            type="url"
            maxLength={300}
            value={link}
            onChange={(event) => setLink(event.target.value)}
          />
        </>
      )}
      <Check
        label="Enviar también un aviso a todos"
        help="Úsalo solo si es urgente que lo lean."
        checked={tellAll}
        onChange={setTellAll}
      />
      <FormResult error={publish.error} />
      <FormActions
        label={publish.isPending ? "Publicando…" : "Publicar"}
        disabled={
          publish.isPending ||
          text.trim().length < 5 ||
          (official && source.trim().length < 3)
        }
        onClose={onClose}
      />
    </form>
  )
}
