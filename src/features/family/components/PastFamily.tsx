import type { Past } from "@/features/family/api/family"
import { deletePast } from "@/features/family/api/family"
import { useFamilyChange } from "@/features/family/hooks/useFamily"
import { tieLabels } from "@/features/family/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { dayOf, formatDate } from "@/lib/dates"

/** Ties that ended and homes this person left. */
export function PastFamily({ past }: { past: Past[] }) {
  return (
    <section className="max-w-3xl space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold">Lo que terminó</h2>
        <p className="max-w-prose">Se borra solo después de un año.</p>
      </div>
      <ul className="divide-y panel px-5">
        {past.map((each) => (
          <PastItem key={each.id} past={each} />
        ))}
      </ul>
    </section>
  )
}

function PastItem({ past: { id, name, kind, since, until } }: { past: Past }) {
  const remove = useFamilyChange(deletePast)
  const shown = name ?? "Sin nombre"
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
      <div>
        <h3 className="text-lg font-semibold break-words">{shown}</h3>
        <p className="text-muted-foreground">
          {kind ? tieLabels[kind] : "Hogar donde viviste"}
        </p>
        <p className="text-muted-foreground">
          Del {formatDate(dayOf(since))} al {formatDate(dayOf(until))}
        </p>
      </div>
      <ConfirmAction
        label="Borrar"
        message={
          kind
            ? `Se borra para ti y para ${shown}. No se puede recuperar.`
            : "Solo tú lo ves. No se puede recuperar."
        }
        confirmLabel="Sí, borrar"
        pendingLabel="Borrando…"
        change={remove}
        onConfirm={() => remove.mutate(id)}
      />
    </li>
  )
}
