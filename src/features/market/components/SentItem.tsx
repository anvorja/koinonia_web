import { withdrawApplication } from "@/features/market/api/market"
import type { SentApplication } from "@/features/market/api/market"
import { useMarketChange } from "@/features/market/hooks/useMarket"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"

const states = {
  SENT: "Todavía no te responden.",
  CHOSEN: "Le interesa tu postulación.",
  DECLINED: "Esta vez no seguiste en el proceso.",
}

export function SentItem({ application }: { application: SentApplication }) {
  const withdraw = useMarketChange(withdrawApplication)
  const { id, title, employer, message, status, reply, closed } = application
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">{title}</h3>
        <p className="break-words">{employer}</p>
        <p className="font-medium">
          {closed && status === "SENT" ? "El empleo se cerró." : states[status]}
        </p>
        {reply && <p className="break-words">Te escribió: {reply}</p>}
        <p className="max-w-prose break-words whitespace-pre-line text-muted-foreground">
          Escribiste: {message}
        </p>
      </div>
      <ConfirmAction
        label="Retirar"
        message="Borramos tu postulación, y quien publicó el empleo deja de verla."
        confirmLabel="Sí, retirarla"
        pendingLabel="Retirando…"
        change={withdraw}
        onConfirm={() => withdraw.mutate(id)}
      />
    </li>
  )
}
