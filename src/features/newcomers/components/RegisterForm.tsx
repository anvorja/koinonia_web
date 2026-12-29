import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledInput } from "@/components/ui/labeled"
import { registerVisitor } from "@/features/newcomers/api/newcomers"
import type { Channel } from "@/features/newcomers/api/newcomers"
import { ReachFields } from "@/features/newcomers/components/ReachFields"
import type { Reach } from "@/features/newcomers/components/ReachFields"
import { useNewcomerChange } from "@/features/newcomers/hooks/useNewcomers"

/** For someone who visits the church and does not use the application. */
export function RegisterForm({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("")
  const [reach, setReach] = useState<Reach>({
    channel: "",
    phone: "",
    interests: [],
  })
  const [allowed, setAllowed] = useState(false)
  const register = useNewcomerChange(registerVisitor)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (register.isPending) return
    register.mutate(
      { ...reach, channel: (reach.channel || null) as Channel, name, allowed },
      { onSuccess: onClose }
    )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Registrar a un visitante"
      className="max-w-xl space-y-5"
    >
      <LabeledInput
        label="Nombre"
        autoFocus
        autoComplete="off"
        maxLength={80}
        value={name}
        onChange={(event) => {
          setName(event.target.value)
          register.reset()
        }}
      />
      <ReachFields
        value={reach}
        channelLabel="¿Cómo prefiere que le contacten?"
        interestsLabel="Qué le interesa (opcional)"
        onChange={(value) => {
          setReach(value)
          register.reset()
        }}
      />
      <Check
        label="Es mayor de edad y me dio permiso"
        help="Para guardar estos datos y contactarle. Sin su permiso no se registra."
        checked={allowed}
        onChange={(checked) => {
          setAllowed(checked)
          register.reset()
        }}
      />
      <FormResult error={register.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="go" disabled={register.isPending}>
          {register.isPending ? "Guardando…" : "Registrar"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
