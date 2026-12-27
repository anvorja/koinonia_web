import { useState } from "react"
import { useParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { MeetingForm } from "@/features/groups/components/MeetingForm"
import { MeetingItem } from "@/features/groups/components/MeetingItem"
import { useMeetings, useOwnGroups } from "@/features/groups/hooks/useGroups"

export function MeetingsPage() {
  const { id = "" } = useParams()
  const [adding, setAdding] = useState(false)
  const group = useOwnGroups().data?.find((each) => each.id === id)
  const agenda = useMeetings(id)
  const { data } = agenda
  return (
    <div className="space-y-8">
      <PageHeader
        title="Reuniones"
        description={[
          group && `${group.name}.`,
          data?.leading && "Solo tú ves quién va. Responder es voluntario.",
          data?.member &&
            "Si quieres, dile al líder si vas. Solo el líder ve tu respuesta, y se borra al día siguiente.",
        ]
          .filter(Boolean)
          .join(" ")}
      />
      {data?.leading &&
        group &&
        (adding ? (
          <MeetingForm
            groupId={id}
            usualTime={group.time}
            onClose={() => setAdding(false)}
          />
        ) : (
          <Button onClick={() => setAdding(true)}>Agregar una reunión</Button>
        ))}
      <QueryState query={{ ...agenda, data: data?.meetings }} empty="">
        {(meetings) => (
          <ul className="max-w-3xl divide-y rounded-2xl bg-card px-5">
            {meetings.map((meeting) => (
              <MeetingItem
                key={meeting.day}
                groupId={id}
                meeting={meeting}
                agenda={data!}
              />
            ))}
          </ul>
        )}
      </QueryState>
    </div>
  )
}
