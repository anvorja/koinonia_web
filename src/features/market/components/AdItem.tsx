import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { TakeDown } from "@/components/TakeDown"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledTextarea } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { ReportLink } from "@/features/learning/components/ReportLink"
import { applyToJob, takeDownAd } from "@/features/market/api/market"
import type { Ad } from "@/features/market/api/market"
import { AdFacts } from "@/features/market/components/AdFacts"
import { useMarketChange } from "@/features/market/hooks/useMarket"
import { formatDate } from "@/lib/dates"

export function AdItem({
  ad,
  applied,
  mayApply,
}: {
  ad: Ad
  applied: boolean
  /** An adult who lets the church keep their data. */
  mayApply: boolean
}) {
  const [applying, setApplying] = useState(false)
  const remove = useMarketChange(takeDownAd)
  const job = ad.kind === "JOB"
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">{ad.title}</h3>
        <p className="text-muted-foreground">
          Lo publicó {ad.owner}.
          {job && ad.lastDay && ` Hasta el ${formatDate(ad.lastDay)}.`}
        </p>
      </div>
      <AdFacts ad={ad} />
      {applied && (
        <p className="font-medium text-secondary-foreground">
          Ya te postulaste.
        </p>
      )}
      {applying ? (
        <ApplicationForm ad={ad} onClose={() => setApplying(false)} />
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          {job && mayApply && !applied && (
            <Button
              variant="go"
              aria-label={`Postularme a ${ad.title}`}
              onClick={() => setApplying(true)}
            >
              Postularme
            </Button>
          )}
          <ReportLink id={ad.ownerId} name={ad.owner} />
        </div>
      )}
      <TakeDown
        name={ad.title}
        help={`Lo lee ${ad.owner}.`}
        change={remove}
        onSend={(reason) => remove.mutate({ id: ad.id, reason })}
      />
    </li>
  )
}

function ApplicationForm({ ad, onClose }: { ad: Ad; onClose: () => void }) {
  const [message, setMessage] = useState("")
  const [sharesPhone, setSharesPhone] = useState(false)
  const apply = useMarketChange(applyToJob)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (apply.isPending) return
    apply.mutate({ id: ad.id, message, sharesPhone }, { onSuccess: onClose })
  }
  return (
    <form
      onSubmit={submit}
      onChange={() => apply.reset()}
      noValidate
      aria-label={`Postularme a ${ad.title}`}
      className="max-w-xl space-y-5"
    >
      <LabeledTextarea
        label="Tu experiencia"
        help={`Solo lo lee ${ad.owner}. Nunca pagues para conseguir un empleo.`}
        maxLength={1000}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
      />
      <Check
        label="Compartir mi teléfono"
        help="Solo con quien publicó el empleo."
        checked={sharesPhone}
        onChange={setSharesPhone}
      />
      <FormResult error={apply.error} />
      <FormActions
        label={apply.isPending ? "Enviando…" : "Enviar"}
        disabled={apply.isPending || !message.trim()}
        onClose={onClose}
      />
    </form>
  )
}
