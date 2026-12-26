import { useState } from "react"
import type { FormEvent } from "react"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledTextarea } from "@/components/ui/labeled"
import { askContact } from "@/features/talents/api/contacts"
import type { Talent } from "@/features/talents/api/talents"
import { useContactChange } from "@/features/talents/hooks/useContacts"

export function AskContact({ talent, name }: { talent: Talent; name: string }) {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState("")
  const [sharePhone, setSharePhone] = useState(false)
  const ask = useContactChange(askContact)
  if (ask.isSuccess) {
    return (
      <p role="status" className="font-medium">
        Enviamos tu solicitud. La respuesta llegará a{" "}
        <Link
          to="/comunidad/contactos"
          className="font-semibold text-secondary-foreground underline underline-offset-4"
        >
          Contactos
        </Link>
        .
      </p>
    )
  }
  if (!open) {
    return (
      <Button
        aria-label={`Pedir contacto por ${talent.title}`}
        onClick={() => setOpen(true)}
      >
        Pedir contacto
      </Button>
    )
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!ask.isPending) ask.mutate({ talentId: talent.id, message, sharePhone })
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={`Pedir contacto por ${talent.title}`}
      className="max-w-xl space-y-4"
    >
      <LabeledTextarea
        label={`Mensaje para ${name}`}
        autoFocus
        maxLength={500}
        value={message}
        help="Cuéntale qué necesitas. Verá tu nombre y decidirá si acepta."
        onChange={(event) => {
          setMessage(event.target.value)
          ask.reset()
        }}
      />
      <Check
        label="Compartir mi teléfono si acepta"
        help="Es el que escribiste en «Tus datos». Puedes retirarlo después."
        checked={sharePhone}
        onChange={(checked) => {
          setSharePhone(checked)
          ask.reset()
        }}
      />
      <FormResult error={ask.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={ask.isPending}>
          {ask.isPending ? "Enviando…" : "Enviar solicitud"}
        </Button>
        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
          Volver
        </Button>
      </div>
    </form>
  )
}
