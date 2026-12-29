import { useState } from "react"
import { useNavigate } from "react-router"
import { Button } from "@/components/ui/button"
import { LabeledInput, LabeledTextarea } from "@/components/ui/labeled"
import { openEmergency } from "@/features/emergency/api/emergency"
import { useEmergencyChange } from "@/features/emergency/hooks/useEmergency"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"

const empty = { title: "", zone: "", closedZones: "", message: "" }

export function OpenEmergencyForm({ onClose }: { onClose: () => void }) {
  const [draft, setDraft] = useState(empty)
  const navigate = useNavigate()
  const open = useEmergencyChange(openEmergency)
  const field = (name: keyof typeof empty) => ({
    value: draft[name],
    onChange: (event: { target: { value: string } }) =>
      setDraft({ ...draft, [name]: event.target.value }),
  })
  const ready =
    draft.title.trim().length >= 3 &&
    draft.zone.trim().length >= 3 &&
    draft.message.trim().length >= 5
  return (
    <section
      aria-label="Activar una emergencia"
      className="max-w-xl space-y-5 panel p-5"
    >
      <h2 className="text-xl font-semibold">Activar una emergencia</h2>
      <LabeledInput
        label="Qué pasa"
        help="Por ejemplo: creciente del río Cauca."
        maxLength={80}
        {...field("title")}
      />
      <LabeledInput
        label="Dónde"
        help="Barrios o sectores afectados."
        maxLength={160}
        {...field("zone")}
      />
      <LabeledTextarea
        label="Zonas cerradas (opcional)"
        help="Lugares a donde nadie debe entrar."
        rows={2}
        maxLength={300}
        {...field("closedZones")}
      />
      <LabeledTextarea
        label="Qué debe hacer la comunidad"
        help="Es el primer mensaje que van a leer."
        maxLength={600}
        {...field("message")}
      />
      {!ready && (
        <p className="text-muted-foreground">
          Escribe qué pasa, dónde y qué debe hacer la comunidad.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {ready && (
          <ConfirmAction
            label="Activar y avisar a todos"
            message="Llega un aviso a toda la comunidad verificada, también a quienes silenciaron los demás avisos. No lo uses para probar."
            confirmLabel="Sí, activar"
            pendingLabel="Avisando…"
            change={open}
            onConfirm={() =>
              open.mutate(draft, {
                onSuccess: ({ id }) => void navigate(`/emergencias/${id}`),
              })
            }
          />
        )}
        <Button variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </section>
  )
}
