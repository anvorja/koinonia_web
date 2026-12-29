import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { LabeledInput, LabeledTextarea } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { askForLoan } from "@/features/sharing/api/sharing"
import type { AvailableThing } from "@/features/sharing/api/sharing"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"
import { today } from "@/lib/dates"

export function BorrowForm({
  thing,
  onClose,
}: {
  thing: AvailableThing
  onClose: () => void
}) {
  const [data, setData] = useState({
    firstDay: "",
    lastDay: "",
    message: "",
    phone: "",
  })
  const ask = useSharingChange(askForLoan)
  const field = (name: keyof typeof data) => ({
    value: data[name],
    onChange: (event: { target: { value: string } }) => {
      setData({ ...data, [name]: event.target.value })
      ask.reset()
    },
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (ask.isPending) return
    ask.mutate(
      {
        ...data,
        thingId: thing.id,
        firstDay: data.firstDay || null,
        lastDay: data.lastDay || null,
      },
      { onSuccess: onClose }
    )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={`Pedir prestado: ${thing.title}`}
      className="max-w-xl space-y-5"
    >
      <div className="grid items-start gap-5 sm:grid-cols-2">
        <LabeledInput
          label="Desde"
          type="date"
          min={today()}
          {...field("firstDay")}
        />
        <LabeledInput
          label="Hasta"
          type="date"
          min={data.firstDay || today()}
          {...field("lastDay")}
        />
      </div>
      <LabeledTextarea
        label="Mensaje (opcional)"
        rows={3}
        maxLength={500}
        help="Lo lee solo el dueño."
        {...field("message")}
      />
      <LabeledInput
        label="Tu teléfono (opcional)"
        type="tel"
        autoComplete="tel"
        maxLength={20}
        help="Lo ve solo el dueño, y hasta la devolución."
        {...field("phone")}
      />
      <FormResult error={ask.error} />
      <FormActions
        label={ask.isPending ? "Enviando…" : "Pedir"}
        disabled={ask.isPending || !data.firstDay || !data.lastDay}
        onClose={onClose}
      />
    </form>
  )
}
