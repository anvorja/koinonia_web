import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { LabeledInput, LabeledTextarea } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { changeThing, offerThing } from "@/features/sharing/api/sharing"
import type { OwnThing } from "@/features/sharing/api/sharing"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"

export function ThingForm({
  thing,
  onClose,
}: {
  thing?: OwnThing
  onClose: () => void
}) {
  const [data, setData] = useState({
    title: thing?.title ?? "",
    details: thing?.details ?? "",
    conditions: thing?.conditions ?? "",
  })
  const offer = useSharingChange(offerThing)
  const edit = useSharingChange(changeThing)
  const pending = offer.isPending || edit.isPending
  const field = (name: keyof typeof data) => ({
    value: data[name],
    onChange: (event: { target: { value: string } }) => {
      setData({ ...data, [name]: event.target.value })
      offer.reset()
      edit.reset()
    },
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (pending) return
    const done = { onSuccess: onClose }
    if (thing)
      edit.mutate({ id: thing.id, version: thing.version, ...data }, done)
    else offer.mutate(data, done)
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={thing ? `Cambiar ${thing.title}` : "Prestar algo"}
      className="max-w-xl space-y-5"
    >
      <LabeledInput
        label="Qué prestas"
        maxLength={80}
        autoComplete="off"
        help="Por ejemplo, un taladro o una carpa."
        {...field("title")}
      />
      <LabeledTextarea
        label="Detalles (opcional)"
        rows={3}
        maxLength={500}
        {...field("details")}
      />
      <LabeledTextarea
        label="Tus condiciones"
        rows={3}
        maxLength={500}
        help="Cómo cuidarlo y qué pides a cambio de prestarlo, sin dinero. No escribas tu dirección ni tu teléfono."
        {...field("conditions")}
      />
      <p className="text-muted-foreground">
        La oficina lo lee antes de publicarlo. La comunidad verificada verá tu
        nombre.
      </p>
      <FormResult error={offer.error ?? edit.error} />
      <FormActions
        label={pending ? "Enviando…" : thing ? "Guardar cambios" : "Prestar"}
        disabled={pending || !data.title.trim() || !data.conditions.trim()}
        onClose={onClose}
      />
    </form>
  )
}
