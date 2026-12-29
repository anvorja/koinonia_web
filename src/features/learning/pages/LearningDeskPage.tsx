import { useState } from "react"
import type { ReactNode } from "react"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { decideLearning, stopMentoring } from "@/features/learning/api/learning"
import type { LearningBoard } from "@/features/learning/api/learning"
import { GuestList } from "@/features/learning/components/GuestList"
import {
  useLearningBoard,
  useLearningChange,
} from "@/features/learning/hooks/useLearning"
import { listAreas, sayWhen } from "@/features/learning/labels"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { ReasonForm } from "@/features/sharing/components/ReasonForm"
import { useAuth } from "@/hooks/useAuth"
import { formatDate } from "@/lib/dates"

export function LearningDeskPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Talleres y mentorías"
        description="Comprueba que todo sea gratis, que no se venda nada y que el lugar no sea una casa."
      />
      <RoleOnly
        allowed={account?.attendsNeeds}
        denied="Solo los pastores y la secretaría revisan los talleres."
      >
        <Desk />
      </RoleOnly>
    </div>
  )
}

function Desk() {
  const { data, error, refetch } = useLearningBoard()
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  const items = [
    ...data.workshops.map((each) => ({
      waiting: each.status === "WAITING",
      item: <WorkshopRow key={`${each.id}-${each.version}`} workshop={each} />,
    })),
    ...data.mentors.map((each) => ({
      waiting: each.status === "WAITING",
      item: <MentorRow key={`${each.id}-${each.version}`} mentor={each} />,
    })),
  ]
  return (
    <div className="space-y-12">
      <List title="Por revisar" empty="No hay nada por revisar.">
        {items.filter(({ waiting }) => waiting).map(({ item }) => item)}
      </List>
      <List title="Publicados" empty="Todavía no hay nada publicado.">
        {items.filter(({ waiting }) => !waiting).map(({ item }) => item)}
      </List>
      <List title="Mentorías" empty="No hay mentorías en curso.">
        {data.mentorings.map((each) => (
          <MentoringRow key={each.id} mentoring={each} />
        ))}
      </List>
    </div>
  )
}

function List({
  title,
  empty,
  children,
}: {
  title: string
  empty: string
  children: ReactNode[]
}) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">{title}</h2>
      {children.length > 0 ? (
        <ul className="max-w-3xl divide-y panel px-5">{children}</ul>
      ) : (
        <p className="text-muted-foreground">{empty}</p>
      )}
    </section>
  )
}

function WorkshopRow({
  workshop,
}: {
  workshop: LearningBoard["workshops"][number]
}) {
  const [reading, setReading] = useState(false)
  const { id, title, status, signedUp } = workshop
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">Taller: {title}</h3>
        <p>
          Lo enseña {workshop.host}. {sayWhen(workshop)}
        </p>
        <p className="break-words">Lugar: {workshop.place}</p>
        <p className="max-w-prose break-words whitespace-pre-line">
          {workshop.about}
        </p>
        {workshop.minors && <Minors />}
        <p className="text-muted-foreground">
          Cupos: {workshop.capacity}.{" "}
          {status === "PUBLISHED" && `Inscritos: ${signedUp}.`}
        </p>
      </div>
      {reading && <GuestList id={id} byOffice />}
      {signedUp > 0 && (
        <Button
          variant="outline"
          aria-expanded={reading}
          aria-label={`${reading ? "Ocultar" : "Ver"} inscritos de ${title}`}
          onClick={() => setReading(!reading)}
        >
          {reading ? "Ocultar inscritos" : "Ver inscritos"}
        </Button>
      )}
      <Decision kind="workshops" name={title} item={workshop} />
    </li>
  )
}

function MentorRow({ mentor }: { mentor: LearningBoard["mentors"][number] }) {
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">
          Mentor: {mentor.name}
        </h3>
        <p>{listAreas(mentor.areas)}</p>
        <p className="max-w-prose break-words whitespace-pre-line">
          {mentor.about}
        </p>
        {mentor.minors && <Minors />}
        <p className="text-muted-foreground">
          Personas a la vez: {mentor.places}.
        </p>
      </div>
      <Decision kind="mentors" name={mentor.name} item={mentor} />
    </li>
  )
}

const Minors = () => (
  <p className="font-medium">
    Incluye menores. Solo se publica si un pastor autorizó a esta persona.
  </p>
)

const Own = () => (
  <p className="text-muted-foreground">
    Es tuyo. Lo atiende otra persona de la oficina.
  </p>
)

function Decision({
  kind,
  name,
  item: { id, status, own, version },
}: {
  kind: "workshops" | "mentors"
  name: string
  item: { id: string; status: string; own: boolean; version: number }
}) {
  const [refusing, setRefusing] = useState(false)
  const decide = useLearningChange(decideLearning)
  const waiting = status === "WAITING"
  if (own) return <Own />
  if (refusing) {
    return (
      <ReasonForm
        maxLength={300}
        label={waiting ? "Por qué no se publica" : "Por qué se retira"}
        help={
          kind === "workshops" && !waiting
            ? "Lo leen quien enseña y quienes se inscribieron."
            : "Lo lee quien lo propuso."
        }
        action={waiting ? "No publicar" : "Retirar"}
        change={decide}
        onSend={(reason) =>
          decide.mutate({ kind, id, version, publish: false, reason })
        }
        onClose={() => setRefusing(false)}
      />
    )
  }
  return (
    <>
      <FormResult error={decide.error} />
      <div className="flex flex-wrap gap-3">
        {waiting && (
          <Button
            variant="go"
            aria-label={`Publicar: ${name}`}
            disabled={decide.isPending}
            onClick={() =>
              decide.mutate({ kind, id, version, publish: true, reason: null })
            }
          >
            Publicar
          </Button>
        )}
        <Button
          variant="outline"
          aria-label={`${waiting ? "No publicar" : "Retirar"}: ${name}`}
          onClick={() => setRefusing(true)}
        >
          {waiting ? "No publicar" : "Retirar"}
        </Button>
      </div>
    </>
  )
}

function MentoringRow({
  mentoring,
}: {
  mentoring: LearningBoard["mentorings"][number]
}) {
  const stop = useLearningChange(stopMentoring)
  const { id, mentor, person, status, endsOn } = mentoring
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">
          {mentor} acompaña a {person}
        </h3>
        <p className="max-w-prose break-words">{mentoring.topic}</p>
        {mentoring.minor && (
          <p className="font-medium">
            Es para un menor que {person} representa.
          </p>
        )}
        <p className="text-muted-foreground">
          {status === "ACTIVE" && endsOn
            ? `Hasta el ${formatDate(endsOn)}`
            : "Todavía no se ponen de acuerdo"}
        </p>
        {mentoring.paused && (
          <p className="font-medium">
            En pausa: el mentor no tiene autorización vigente para menores.
          </p>
        )}
      </div>
      {mentoring.own ? (
        <Own />
      ) : (
        <ConfirmAction
          label="Detener"
          message="La mentoría termina, dejan de ver los teléfonos y les avisamos a los dos."
          confirmLabel="Sí, detenerla"
          pendingLabel="Deteniendo…"
          change={stop}
          onConfirm={() => stop.mutate(id)}
        />
      )}
    </li>
  )
}
