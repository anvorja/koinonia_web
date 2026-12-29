import { useState } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { closeAd, confirmAd } from "@/features/market/api/market"
import type { OwnAd } from "@/features/market/api/market"
import { AdFacts } from "@/features/market/components/AdFacts"
import { AdForm } from "@/features/market/components/AdForm"
import { ReceivedList } from "@/features/market/components/ReceivedList"
import { useMarketChange } from "@/features/market/hooks/useMarket"
import { countApplications } from "@/features/market/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { formatDate } from "@/lib/dates"

function sayStatus({ status, answer, lapsed, lastDay }: OwnAd) {
  if (status === "WAITING") return "La oficina lo está revisando."
  if (status === "REJECTED") return `No se publicó. Motivo: ${answer}`
  if (status === "CLOSED") {
    return answer ? `La oficina lo retiró. Motivo: ${answer}` : "Cerrado."
  }
  if (lapsed) return "Ya no se muestra, porque pasó su plazo."
  return `Publicado hasta el ${formatDate(lastDay!)}.`
}

export function OwnAdItem({ ad }: { ad: OwnAd }) {
  const [doing, setDoing] = useState<"edit" | "read" | null>(null)
  const confirm = useMarketChange(confirmAd)
  const close = useMarketChange(closeAd)
  const { id, title, version, status } = ad
  const job = ad.kind === "JOB"
  if (doing === "edit") {
    return (
      <li className="py-5">
        <AdForm ad={ad} onClose={() => setDoing(null)} />
      </li>
    )
  }
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">{title}</h3>
        <p className="font-medium break-words">{sayStatus(ad)}</p>
      </div>
      <AdFacts ad={ad} />
      {job && ad.applications > 0 && (
        <p>{countApplications(ad.applications)}.</p>
      )}
      {doing === "read" && <ReceivedList id={id} />}
      <FormResult error={confirm.error} />
      <div className="flex flex-wrap gap-3">
        {ad.mayConfirm && (
          <Button
            variant="go"
            aria-label={`Sigue vigente: ${title}`}
            disabled={confirm.isPending}
            onClick={() => confirm.mutate({ id, version })}
          >
            {confirm.isPending ? "Guardando…" : "Sigue vigente"}
          </Button>
        )}
        {job && ad.applications > 0 && (
          <Button
            variant="outline"
            aria-expanded={doing === "read"}
            onClick={() => setDoing(doing === "read" ? null : "read")}
          >
            {doing === "read" ? "Ocultar postulaciones" : "Ver postulaciones"}
          </Button>
        )}
        {status !== "CLOSED" && !(job && status === "PUBLISHED") && (
          <Button variant="outline" onClick={() => setDoing("edit")}>
            Corregir
          </Button>
        )}
        {status !== "CLOSED" && (
          <ConfirmAction
            label="Cerrar"
            message={
              job
                ? "Deja de mostrarse y avisamos a quienes se postularon. A los 30 días borramos sus postulaciones."
                : "Deja de mostrarse. Para volver a publicarlo, tendrás que enviarlo otra vez."
            }
            confirmLabel="Sí, cerrarlo"
            pendingLabel="Cerrando…"
            change={close}
            onConfirm={() => close.mutate({ id, version })}
          />
        )}
      </div>
    </li>
  )
}
