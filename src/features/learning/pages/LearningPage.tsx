import { useState } from "react"
import type { ReactNode } from "react"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { WatchNotice } from "@/components/WatchNotice"
import { Button } from "@/components/ui/button"
import { ReadyToAnswer } from "@/features/emergency/components/ReadyToAnswer"
import type { Learning } from "@/features/learning/api/learning"
import { MentorItem } from "@/features/learning/components/MentorItem"
import { MentoringItem } from "@/features/learning/components/MentoringItem"
import { OwnMentorOffer } from "@/features/learning/components/OwnMentorOffer"
import { WorkshopForm } from "@/features/learning/components/WorkshopForm"
import { WorkshopItem } from "@/features/learning/components/WorkshopItem"
import { useLearning } from "@/features/learning/hooks/useLearning"
import { useAuth } from "@/hooks/useAuth"
import { useWatching } from "@/hooks/useWatching"

export function LearningPage() {
  const { account } = useAuth()
  const watching = useWatching()
  return (
    <div className="space-y-10">
      <PageHeader
        title="Talleres y mentorías"
        description="Aprende de otras personas o enseña lo que sabes. Todo es gratis."
      />
      <WatchNotice here />
      {watching ? (
        <Watched />
      ) : account?.communityAccess ? (
        <Content />
      ) : (
        <p className="max-w-prose">
          Esta parte se abre cuando la iglesia verifica tu cuenta.
        </p>
      )}
    </div>
  )
}

function Content() {
  const { data, error, refetch } = useLearning(true)
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  return (
    <ReadyToAnswer
      need={data.need}
      adult="Los talleres y las mentorías son para mayores de edad, y a los menores los inscribe el adulto que los representa. Si eres adulto, escribe tu fecha de nacimiento en «Tus datos»."
      why="Para guardar tus inscripciones y tus mentorías, primero danos permiso."
    >
      <div className="space-y-12">
        {data.mentorings.length > 0 && (
          <List title="Tus mentorías">
            {data.mentorings.map((each) => (
              <MentoringItem
                key={`${each.id}-${each.version}`}
                mentoring={each}
              />
            ))}
          </List>
        )}
        <Workshops learning={data} />
        <Mentors learning={data} />
      </div>
    </ReadyToAnswer>
  )
}

/** What is published, without signing up nor teaching. */
function Watched() {
  const { data, error, refetch } = useLearning(true)
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  return (
    <div className="space-y-12">
      <List title="Talleres" empty="Todavía no hay talleres publicados.">
        {data.workshops.map((each) => (
          <WorkshopItem
            key={each.id}
            workshop={{ ...each, open: false }}
            minors={[]}
            mayTeachMinors={false}
          />
        ))}
      </List>
      <List title="Mentores" empty="Todavía no hay mentores.">
        {data.mentors.map((each) => (
          <MentorItem key={each.id} mentor={each} minors={[]} mayAsk={false} />
        ))}
      </List>
    </div>
  )
}

function Workshops({ learning }: { learning: Learning }) {
  const [proposing, setProposing] = useState(false)
  const { workshops, minors, mayTeachMinors } = learning
  return (
    <div className="space-y-6">
      <List
        title="Talleres"
        empty="Todavía no hay talleres. Propón el primero."
      >
        {workshops.map((each) => (
          <WorkshopItem
            key={`${each.id}-${each.version}`}
            workshop={each}
            minors={minors}
            mayTeachMinors={mayTeachMinors}
          />
        ))}
      </List>
      {proposing ? (
        <WorkshopForm
          mayTeachMinors={mayTeachMinors}
          onClose={() => setProposing(false)}
        />
      ) : (
        <Button variant="outline" onClick={() => setProposing(true)}>
          Proponer un taller
        </Button>
      )}
    </div>
  )
}

function Mentors({ learning }: { learning: Learning }) {
  const { mentors, minors, offer, mayTeachMinors } = learning
  return (
    <div className="space-y-6">
      <List
        title="Mentores"
        note="Un mentor te acompaña por unas semanas en estudio, trabajo u oficios. No reemplaza la consejería de un pastor ni a un profesional de la salud."
        empty="Todavía no hay mentores."
      >
        {mentors.map((each) => (
          <MentorItem key={each.id} mentor={each} minors={minors} />
        ))}
      </List>
      <OwnMentorOffer offer={offer} mayTeachMinors={mayTeachMinors} />
    </div>
  )
}

function List({
  title,
  note,
  empty,
  children,
}: {
  title: string
  note?: string
  empty?: string
  children: ReactNode[]
}) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">{title}</h2>
      {note && <p className="max-w-prose">{note}</p>}
      {children.length > 0 ? (
        <ul className="max-w-3xl divide-y panel px-5">{children}</ul>
      ) : (
        <p className="text-muted-foreground">{empty}</p>
      )}
    </section>
  )
}
