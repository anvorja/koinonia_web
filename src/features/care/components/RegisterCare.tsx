import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { registerCare } from "@/features/care/api/care"
import type { Help } from "@/features/care/api/care"
import { FormActions } from "@/features/care/components/FormActions"
import { HelpFields } from "@/features/care/components/HelpFields"
import { useCareChange } from "@/features/care/hooks/useCare"

/** For someone who asked the church in person or by phone. */
export function RegisterCare({ recordId }: { recordId: string }) {
  const [open, setOpen] = useState(false)
  const [help, setHelp] = useState<Help[]>([])
  const [allowed, setAllowed] = useState(false)
  const register = useCareChange(registerCare)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!register.isPending) register.mutate({ recordId, help, allowed })
  }
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Acompañamiento en casa</h2>
      {register.isSuccess ? (
        <p role="status" className="font-medium">
          Ya lo recibieron los pastores y el equipo de protección.
        </p>
      ) : open ? (
        <form
          onSubmit={submit}
          noValidate
          aria-label="Pedir acompañamiento en casa"
          className="space-y-5"
        >
          <HelpFields
            label="¿Qué ayuda necesita?"
            value={help}
            onChange={(value) => {
              setHelp(value)
              register.reset()
            }}
          />
          <Check
            label="Me dio permiso para anotarlo"
            help="Sin su permiso no se registra. No escribas diagnósticos en ninguna parte."
            checked={allowed}
            onChange={(checked) => {
              setAllowed(checked)
              register.reset()
            }}
          />
          <FormResult error={register.error} />
          <FormActions
            label={register.isPending ? "Enviando…" : "Enviar"}
            disabled={register.isPending || help.length === 0 || !allowed}
            onClose={() => setOpen(false)}
          />
        </form>
      ) : (
        <Button variant="outline" onClick={() => setOpen(true)}>
          Pedir acompañamiento en casa
        </Button>
      )}
    </section>
  )
}
