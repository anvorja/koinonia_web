import { useMutation } from "@tanstack/react-query"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { listNames } from "@/features/care/labels"
import {
  answerTask,
  finishTask,
  readPlace,
} from "@/features/emergency/api/emergency"
import type { EmergencyTask } from "@/features/emergency/api/emergency"
import { useEmergencyChange } from "@/features/emergency/hooks/useEmergency"
import { countPeople, listNeeds } from "@/features/emergency/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"

export function TaskItem({ task }: { task: EmergencyTask }) {
  const answer = useEmergencyChange(answerTask)
  const finish = useEmergencyChange(finishTask)
  const { id, going, accepted } = task
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">
          {going ? (task.name ?? "Sin nombre") : "Alguien necesita ayuda"}
        </h3>
        <p className="break-words">
          {task.emergency}. Zona: {task.zone}
        </p>
        <p className="break-words">Van: {listNames(task.helpers)}</p>
        {going && (
          <p>
            Necesita: {listNeeds(task.needs)}
            {task.people && `, para ${countPeople(task.people)}`}
          </p>
        )}
        {task.closedZones && (
          <p className="font-medium break-words">
            No entres a: {task.closedZones}
          </p>
        )}
      </div>
      {accepted && !going && (
        <p role="status" className="max-w-prose">
          Aceptaste. Cuando todos acepten, verás a quién ayudan y dónde está. No
          salgas todavía.
        </p>
      )}
      {going && <PlaceReader id={id} />}
      <FormResult error={answer.error} />
      <div className="flex flex-wrap gap-3">
        {!accepted && (
          <Button
            variant="go"
            disabled={answer.isPending}
            onClick={() => answer.mutate({ id, going: true })}
          >
            Puedo ir
          </Button>
        )}
        {going && (
          <ConfirmAction
            label="Ya ayudamos"
            danger={false}
            message="Dejan de ver el nombre y el lugar, y avisamos a quienes dirigen la emergencia."
            confirmLabel="Sí, ya ayudamos"
            pendingLabel="Guardando…"
            change={finish}
            onConfirm={() => finish.mutate(id)}
          />
        )}
        <ConfirmAction
          label="No puedo ir"
          message="La salida se cancela para todos, porque nadie va solo. Avisamos a quienes dirigen para que elijan a otras personas."
          confirmLabel="Sí, no puedo ir"
          pendingLabel="Avisando…"
          change={answer}
          onConfirm={() => answer.mutate({ id, going: false })}
        />
      </div>
    </li>
  )
}

/** Each reading is recorded, so it happens only when asked for. */
function PlaceReader({ id }: { id: string }) {
  const reading = useMutation({ mutationFn: () => readPlace(id), gcTime: 0 })
  if (reading.data) {
    const { place, note } = reading.data
    return (
      <div role="status" className="space-y-1">
        <p className="font-medium break-words">
          {place ?? "No escribió dónde está. Pregunta a quien dirige."}
        </p>
        {note && <p className="break-words">{note}</p>}
      </div>
    )
  }
  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        disabled={reading.isPending}
        onClick={() => reading.mutate()}
      >
        {reading.isPending ? "Abriendo…" : "Ver el lugar"}
      </Button>
      <FormResult error={reading.error} />
    </div>
  )
}
