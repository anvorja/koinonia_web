import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Check } from "@/components/ui/check"
import { LabeledInput, LabeledTextarea } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { offerGift } from "@/features/sharing/api/sharing"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"
import { today } from "@/lib/dates"

export function GiveForm({ onClose }: { onClose: () => void }) {
  const [data, setData] = useState({
    title: "",
    details: "",
    medicine: false,
    expiresOn: "",
    prescription: false,
    fit: false,
  })
  const offer = useSharingChange(offerGift)
  const change = (changed: Partial<typeof data>) => {
    setData({ ...data, ...changed })
    offer.reset()
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (offer.isPending) return
    const { title, details, medicine, expiresOn, prescription, fit } = data
    offer.mutate(
      {
        title,
        details,
        medicine: medicine
          ? { expiresOn: expiresOn || null, prescription, fit }
          : null,
      },
      { onSuccess: onClose }
    )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Donar algo"
      className="max-w-xl space-y-5"
    >
      <LabeledInput
        label="Qué donas"
        maxLength={80}
        autoComplete="off"
        help="Por ejemplo, un coche de bebé. No recibimos dinero, armas, alcohol ni comida abierta o vencida."
        value={data.title}
        onChange={(event) => change({ title: event.target.value })}
      />
      <LabeledTextarea
        label="Detalles (opcional)"
        rows={3}
        maxLength={500}
        help="La talla, el tamaño o en qué estado está. Los pañales y las cosas de aseo deben estar cerrados."
        value={data.details}
        onChange={(event) => change({ details: event.target.value })}
      />
      <Check
        label="Es una medicina"
        checked={data.medicine}
        onChange={(medicine) => change({ medicine })}
      />
      {data.medicine && (
        <div className="space-y-5 rounded-panel bg-secondary p-5">
          <p>
            La comunidad no la ve. Una persona del área de la salud la revisa
            antes de entregarla.
          </p>
          <LabeledInput
            label="Fecha de vencimiento"
            type="date"
            min={today()}
            help="La que dice el empaque."
            value={data.expiresOn}
            onChange={(event) => change({ expiresOn: event.target.value })}
          />
          <Check
            label="Exige fórmula médica"
            help="Los antibióticos siempre la exigen."
            checked={data.prescription}
            onChange={(prescription) => change({ prescription })}
          />
          <Check
            label="Está cerrada y en su empaque, no es de control especial y no necesita nevera"
            checked={data.fit}
            onChange={(fit) => change({ fit })}
          />
        </div>
      )}
      <p className="text-muted-foreground">
        La oficina lo lee antes de publicarlo. Nadie más sabrá que lo diste tú.
      </p>
      <FormResult error={offer.error} />
      <FormActions
        label={offer.isPending ? "Enviando…" : "Donar"}
        disabled={offer.isPending || !data.title.trim()}
        onClose={onClose}
      />
    </form>
  )
}
