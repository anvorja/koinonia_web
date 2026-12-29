import { useState } from "react"
import type { FormEvent } from "react"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { offerHelp, withdrawOffer } from "@/features/emergency/api/emergency"
import type { Aid, OpenEmergency } from "@/features/emergency/api/emergency"
import { Choices } from "@/features/emergency/components/Choices"
import { useEmergencyChange } from "@/features/emergency/hooks/useEmergency"
import { aidLabels, listAids } from "@/features/emergency/labels"

export function OwnOffer({
  emergency: { id, offer },
}: {
  emergency: OpenEmergency
}) {
  const [open, setOpen] = useState(false)
  const withdraw = useEmergencyChange(withdrawOffer)
  if (open) {
    return <OfferForm id={id} offer={offer} onClose={() => setOpen(false)} />
  }
  return (
    <section className="space-y-3">
      <h3 className="text-lg font-semibold">Ayudar a otros</h3>
      {offer ? (
        <p className="max-w-prose break-words">
          Ofreciste: {listAids(offer.aids)}.{" "}
          {offer.details && <>{offer.details} </>}
          No salgas hasta que te lo pidan.
        </p>
      ) : (
        <p className="max-w-prose">
          Si quieres llevar ropa, alimentos u otras cosas, mira{" "}
          <Link
            to="/donaciones"
            className="font-semibold text-secondary-foreground underline underline-offset-4"
          >
            qué se necesita
          </Link>
          .
        </p>
      )}
      <FormResult error={withdraw.error} />
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={() => setOpen(true)}>
          {offer ? "Cambiar lo que ofrezco" : "Puedo ayudar"}
        </Button>
        {offer && (
          <Button
            variant="outline"
            disabled={withdraw.isPending}
            onClick={() => withdraw.mutate(id)}
          >
            Ya no puedo ayudar
          </Button>
        )}
      </div>
    </section>
  )
}

function OfferForm({
  id,
  offer,
  onClose,
}: {
  id: string
  offer: OpenEmergency["offer"]
  onClose: () => void
}) {
  const [aids, setAids] = useState<Aid[]>(offer?.aids ?? [])
  const [details, setDetails] = useState(offer?.details ?? "")
  const save = useEmergencyChange(offerHelp)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!save.isPending)
      save.mutate({ id, aids, details }, { onSuccess: onClose })
  }
  return (
    <form
      onSubmit={submit}
      onChange={() => save.reset()}
      noValidate
      aria-label="Puedo ayudar"
      className="max-w-xl space-y-5"
    >
      <Choices
        legend="¿En qué puedes ayudar?"
        labels={aidLabels}
        value={aids}
        onChange={setAids}
      />
      <LabeledTextarea
        label="Detalles (opcional)"
        help="Por ejemplo: cuántas personas caben o a qué horas puedes. Lo ven solo quienes dirigen la emergencia."
        rows={3}
        maxLength={300}
        value={details}
        onChange={(event) => setDetails(event.target.value)}
      />
      <FormResult error={save.error} />
      <FormActions
        label={save.isPending ? "Enviando…" : "Ofrecer mi ayuda"}
        disabled={save.isPending || aids.length === 0}
        onClose={onClose}
      />
    </form>
  )
}
