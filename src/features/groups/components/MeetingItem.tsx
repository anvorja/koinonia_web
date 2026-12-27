import { useState } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { answerMeeting, planMeeting } from "@/features/groups/api/groups"
import type { Agenda, Meeting } from "@/features/groups/api/groups"
import { MeetingForm } from "@/features/groups/components/MeetingForm"
import { useGroupChange } from "@/features/groups/hooks/useGroups"
import { describeTime } from "@/features/groups/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { churchTime, formatDay } from "@/lib/dates"

export function MeetingItem({
  groupId,
  meeting,
  agenda,
}: {
  groupId: string
  meeting: Meeting
  agenda: Agenda
}) {
  const [editing, setEditing] = useState(false)
  const { day, time, topic, cancelled, replies } = meeting
  const when = formatDay(churchTime(`${day}T12:00:00`))
  if (editing) {
    return (
      <li className="space-y-4 py-5">
        <h2 className="text-lg font-semibold">{when}</h2>
        <MeetingForm
          groupId={groupId}
          usualTime={time}
          meeting={meeting}
          onClose={() => setEditing(false)}
        />
      </li>
    )
  }
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">{when}</h2>
        <p className="font-medium">
          {cancelled ? "Cancelada" : describeTime(time)}
        </p>
        {topic && <p className="break-words">Tema: {topic}</p>}
        {!cancelled && replies && <Replies {...replies} />}
      </div>
      {agenda.member && !cancelled && (
        <Answer groupId={groupId} meeting={meeting} when={when} />
      )}
      {agenda.leading && (
        <Plan
          groupId={groupId}
          meeting={meeting}
          onEdit={() => setEditing(true)}
        />
      )}
    </li>
  )
}

function Replies({ going, notGoing }: NonNullable<Meeting["replies"]>) {
  if (going.length + notGoing.length === 0) {
    return <p className="text-muted-foreground">Nadie ha respondido todavía.</p>
  }
  return (
    <>
      {going.length > 0 && (
        <p className="break-words">
          Van {going.length}: {going.join(", ")}
        </p>
      )}
      {notGoing.length > 0 && (
        <p className="break-words">No pueden: {notGoing.join(", ")}</p>
      )}
    </>
  )
}

function Answer({
  groupId,
  meeting,
  when,
}: {
  groupId: string
  meeting: Meeting
  when: string
}) {
  const { day, going } = meeting
  const answer = useGroupChange(answerMeeting)
  const choices = [
    { value: true, label: "Voy a ir" },
    { value: false, label: "No puedo" },
  ]
  return (
    <div className="space-y-3">
      <div
        role="group"
        aria-label={`Tu respuesta para: ${when}`}
        className="flex flex-wrap gap-3"
      >
        {choices.map(({ value, label }) => (
          <Button
            key={label}
            variant={going === value ? "secondary" : "outline"}
            aria-pressed={going === value}
            disabled={answer.isPending}
            onClick={() => answer.mutate({ id: groupId, day, going: value })}
          >
            {label}
          </Button>
        ))}
        {going !== null && (
          <Button
            variant="ghost"
            disabled={answer.isPending}
            onClick={() => answer.mutate({ id: groupId, day, going: null })}
          >
            Quitar mi respuesta
          </Button>
        )}
      </div>
      <FormResult error={answer.error} />
    </div>
  )
}

function Plan({
  groupId,
  meeting,
  onEdit,
}: {
  groupId: string
  meeting: Meeting
  onEdit: () => void
}) {
  const plan = useGroupChange(planMeeting)
  const { day, time, cancelled } = meeting
  const topic = meeting.topic ?? ""
  if (cancelled) {
    return (
      <div className="space-y-3">
        <Button
          variant="outline"
          disabled={plan.isPending}
          onClick={() =>
            plan.mutate({ id: groupId, day, time, topic, cancelled: false })
          }
        >
          {plan.isPending ? "Guardando…" : "Volver a programarla"}
        </Button>
        <FormResult error={plan.error} />
      </div>
    )
  }
  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="outline" onClick={onEdit}>
        Cambiar
      </Button>
      <ConfirmAction
        label="Cancelar reunión"
        message="Las personas del grupo reciben un aviso, y se borran las respuestas de ese día."
        confirmLabel="Sí, cancelarla"
        pendingLabel="Guardando…"
        change={plan}
        onConfirm={() =>
          plan.mutate({ id: groupId, day, time, topic, cancelled: true })
        }
      />
    </div>
  )
}
