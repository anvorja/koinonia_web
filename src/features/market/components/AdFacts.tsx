import type { AdDetails } from "@/features/market/api/market"
import { contractLabels } from "@/features/market/labels"

/** What an ad says, the same for the community, its owner and the office. */
export function AdFacts({ ad }: { ad: AdDetails }) {
  const facts =
    ad.kind === "JOB"
      ? [
          ["Contrata", ad.employer],
          ["Barrio", ad.neighborhood],
          ["Horario", ad.schedule],
          ["Contrato", ad.contract && contractLabels[ad.contract]],
          ["Pago", ad.pay],
        ]
      : [
          ["Barrio", ad.neighborhood],
          ["Modalidad", ad.paid ? "Pagado" : "Voluntario, sin cobro"],
          ["Contacto", ad.contact],
        ]
  return (
    <div className="space-y-3">
      <p className="max-w-prose break-words whitespace-pre-line">{ad.about}</p>
      <dl className="grid max-w-prose gap-x-6 gap-y-1 sm:grid-cols-[7rem_1fr]">
        {facts.map(
          ([name, value]) =>
            value && (
              <div key={name} className="contents">
                <dt className="text-muted-foreground max-sm:mt-1">{name}</dt>
                <dd className="font-medium break-words">{value}</dd>
              </div>
            )
        )}
      </dl>
    </div>
  )
}
