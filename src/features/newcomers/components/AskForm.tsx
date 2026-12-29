import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledTextarea } from "@/components/ui/labeled"
import { askForCompany } from "@/features/newcomers/api/newcomers"
import type { Channel, Company } from "@/features/newcomers/api/newcomers"
import { ReachFields } from "@/features/newcomers/components/ReachFields"
import type { Reach } from "@/features/newcomers/components/ReachFields"
import { useNewcomerChange } from "@/features/newcomers/hooks/useNewcomers"

/** Without `company` it asks for the first time. */
export function AskForm({
  company,
  phone,
  onClose,
}: {
  company?: Company
  /** The one that the person already wrote in their data. */
  phone: string
  onClose?: () => void
}) {
  const [reach, setReach] = useState<Reach>({
    channel: company?.channel ?? "",
    phone: company?.phone ?? phone,
    interests: company?.interests ?? [],
  })
  const [message, setMessage] = useState(company?.message ?? "")
  const [adult, setAdult] = useState(company !== undefined)
  const ask = useNewcomerChange(askForCompany)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (ask.isPending) return
    ask.mutate(
      { ...reach, channel: (reach.channel || null) as Channel, message, adult },
      { onSuccess: onClose }
    )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Pedir que me acompañen"
      className="max-w-xl space-y-5"
    >
      <ReachFields
        value={reach}
        channelLabel="¿Cómo prefieres que te contactemos?"
        interestsLabel="Qué te interesa (opcional)"
        onChange={(value) => {
          setReach(value)
          ask.reset()
        }}
      />
      <LabeledTextarea
        label="Mensaje (opcional)"
        rows={3}
        maxLength={300}
        help="Lo lee solo quien te acompañe. No hace falta contar nada privado."
        value={message}
        onChange={(event) => {
          setMessage(event.target.value)
          ask.reset()
        }}
      />
      {!company && (
        <Check
          label="Soy mayor de edad"
          help="Si no, pídelo con el adulto que te representa."
          checked={adult}
          onChange={(checked) => {
            setAdult(checked)
            ask.reset()
          }}
        />
      )}
      <FormResult error={ask.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="go" disabled={ask.isPending}>
          {ask.isPending
            ? "Enviando…"
            : company
              ? "Guardar"
              : "Pedir que me acompañen"}
        </Button>
        {onClose && (
          <Button type="button" variant="outline" onClick={onClose}>
            Volver
          </Button>
        )}
      </div>
    </form>
  )
}
