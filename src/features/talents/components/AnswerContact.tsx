import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledTextarea } from "@/components/ui/labeled"
import { answerContact } from "@/features/talents/api/contacts"
import type { Contact } from "@/features/talents/api/contacts"
import { useContactChange } from "@/features/talents/hooks/useContacts"

/** Saying no is as easy as saying yes, and neither needs an explanation. */
export function AnswerContact({
  contact,
  name,
}: {
  contact: Contact
  name: string
}) {
  const [accepted, setAccepted] = useState<boolean | null>(null)
  const [answer, setAnswer] = useState("")
  const [sharePhone, setSharePhone] = useState(false)
  const send = useContactChange(answerContact)
  if (accepted === null) {
    return (
      <>
        <Button
          aria-label={`Aceptar a ${name}`}
          onClick={() => setAccepted(true)}
        >
          Aceptar
        </Button>
        <Button
          variant="outline"
          aria-label={`No aceptar a ${name}`}
          onClick={() => setAccepted(false)}
        >
          No aceptar
        </Button>
      </>
    )
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!send.isPending)
      send.mutate({ id: contact.id, accepted, answer, sharePhone })
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={`Responder a ${name}`}
      className="max-w-xl basis-full space-y-4"
    >
      <LabeledTextarea
        label="Respuesta (opcional)"
        autoFocus
        rows={3}
        maxLength={500}
        value={answer}
        help={
          accepted
            ? "Dile cómo prefieres que hablen."
            : "Puedes dejarla vacía: verá que no aceptaste."
        }
        onChange={(event) => {
          setAnswer(event.target.value)
          send.reset()
        }}
      />
      {accepted && (
        <Check
          label="Compartir mi teléfono"
          help={`Solo lo verá ${name}. Puedes retirarlo después.`}
          checked={sharePhone}
          onChange={(checked) => {
            setSharePhone(checked)
            send.reset()
          }}
        />
      )}
      <FormResult error={send.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={send.isPending}>
          {send.isPending
            ? "Enviando…"
            : accepted
              ? "Aceptar contacto"
              : "Responder que no"}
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
  )
}
