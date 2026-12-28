import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { openVisit } from "@/features/visits/api/visits"
import { useVisitChange } from "@/features/visits/hooks/useVisits"

export function OpenVisit({ recordId }: { recordId: string }) {
  const open = useVisitChange(openVisit)
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Visitas</h2>
      {open.isSuccess ? (
        <p role="status" className="font-medium">
          Quedó en «Visitas». Elige allí quién va.
        </p>
      ) : (
        <ConfirmAction
          label="Abrir una visita"
          danger={false}
          message="Hazlo solo si la persona la pidió. Quien elijas verá su dirección hasta que termine."
          confirmLabel="Sí, la pidió"
          pendingLabel="Abriendo…"
          change={open}
          onConfirm={() => open.mutate(recordId)}
        />
      )}
    </section>
  )
}
