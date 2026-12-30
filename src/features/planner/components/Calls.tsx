import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { closeCall } from "@/features/planner/api/planner"
import type { HomeCall } from "@/features/planner/api/planner"
import { useCalls, usePlannerChange } from "@/features/planner/hooks/usePlanner"
import { formatDate } from "@/lib/dates"

/** The invitations that the community reads now. */
export function Calls({ decides }: { decides: boolean }) {
  const { data } = useCalls()
  if (!data || data.length === 0) return null
  return (
    <section className="max-w-3xl space-y-3">
      <h2 className="text-xl font-semibold">Invitaciones publicadas</h2>
      <ul className="divide-y panel px-5">
        {data.map((call) => (
          <Call key={call.id} call={call} decides={decides} />
        ))}
      </ul>
    </section>
  )
}

function Call({ call, decides }: { call: HomeCall; decides: boolean }) {
  const close = usePlannerChange(closeCall)
  return (
    <li className="space-y-3 py-5">
      <p>
        <strong>{call.area}</strong>, hasta el {formatDate(call.lastDay)}
      </p>
      {decides && (
        <ConfirmAction
          label="Quitar"
          message="La comunidad deja de verla."
          confirmLabel="Sí, quitarla"
          pendingLabel="Quitando…"
          change={close}
          onConfirm={() => close.mutate(call.id)}
        />
      )}
    </li>
  )
}
