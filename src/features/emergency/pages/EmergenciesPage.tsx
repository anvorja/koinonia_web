import { cn } from "cn"
import { useState } from "react"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice, QueryState } from "@/components/QueryState"
import { WatchNotice } from "@/components/WatchNotice"
import { Button, buttonVariants } from "@/components/ui/button"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import type {
  LedEmergency,
  Missing,
  OpenEmergency,
} from "@/features/emergency/api/emergency"
import { Bulletins } from "@/features/emergency/components/Bulletins"
import { CallFirst } from "@/features/emergency/components/CallFirst"
import { OpenEmergencyForm } from "@/features/emergency/components/OpenEmergencyForm"
import { OwnAnswer } from "@/features/emergency/components/OwnAnswer"
import { OwnOffer } from "@/features/emergency/components/OwnOffer"
import { ReadyToAnswer } from "@/features/emergency/components/ReadyToAnswer"
import { TaskItem } from "@/features/emergency/components/TaskItem"
import {
  useEmergencies,
  useEmergencyTasks,
  useLedEmergencies,
} from "@/features/emergency/hooks/useEmergency"
import { countPeople } from "@/features/emergency/labels"
import { useAuth } from "@/hooks/useAuth"
import { useWatching } from "@/hooks/useWatching"
import { dayOf, formatDate } from "@/lib/dates"

export function EmergenciesPage() {
  const { account } = useAuth()
  const watching = useWatching()
  const allowed = account?.communityAccess === true || watching
  const query = useEmergencies(allowed)
  const { data } = query
  return (
    <div className="space-y-10">
      <PageHeader
        title="Emergencias"
        description="Para que la iglesia se organice y ayude cuando pasa algo grave."
      />
      <CallFirst />
      <WatchNotice />
      {allowed ? (
        <>
          {!watching && <Tasks />}
          <QueryState
            query={{ ...query, data: data?.open }}
            empty="No hay ninguna emergencia activa. Si la iglesia activa una, te avisamos."
          >
            {(open) => (
              <div className="space-y-8">
                {open.map((each) => (
                  <Current
                    key={each.id}
                    emergency={each}
                    need={data?.need ?? null}
                  />
                ))}
              </div>
            )}
          </QueryState>
          {data?.mayOpen && !watching && <Leading />}
        </>
      ) : (
        <p className="max-w-prose">
          Esta parte se abre cuando la iglesia verifica tu cuenta.
        </p>
      )}
    </div>
  )
}

function Tasks() {
  const { data, error, refetch } = useEmergencyTasks()
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data?.length) return null
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Te piden ir a ayudar</h2>
      <ul className="max-w-3xl divide-y panel px-5">
        {data.map((task) => (
          <TaskItem key={task.id} task={task} />
        ))}
      </ul>
      <p className="max-w-prose text-muted-foreground">
        Queda registro de cada vez que abres un lugar. No lo copies ni lo
        compartas.
      </p>
    </section>
  )
}

function Current({
  emergency,
  need,
}: {
  emergency: OpenEmergency
  need: Missing | null
}) {
  const watching = useWatching()
  return (
    <article className="max-w-3xl space-y-8 panel p-5">
      <header className="space-y-1">
        <h2 className="text-2xl font-bold break-words">{emergency.title}</h2>
        <p className="break-words">Zona: {emergency.zone}</p>
        {emergency.closedZones && (
          <p className="font-medium break-words">
            Zonas cerradas, no entres: {emergency.closedZones}
          </p>
        )}
      </header>
      <Bulletins bulletins={emergency.bulletins} />
      {!watching && (
        <ReadyToAnswer need={need}>
          <OwnAnswer emergency={emergency} />
          <OwnOffer emergency={emergency} />
        </ReadyToAnswer>
      )}
    </article>
  )
}

/** For the pastors and those they trust. */
function Leading() {
  const { account } = useAuth()
  const [opening, setOpening] = useState(false)
  const locked = account?.secondFactorNeeded === true
  const { data, error, refetch } = useLedEmergencies(!locked)
  if (locked) return <SecondFactorNotice />
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Dirigir</h2>
      {error && <ErrorNotice error={error} onRetry={() => void refetch()} />}
      {data && data.length > 0 && (
        <ul className="max-w-3xl divide-y panel px-5">
          {data.map((each) => (
            <Led key={each.id} emergency={each} />
          ))}
        </ul>
      )}
      {opening ? (
        <OpenEmergencyForm onClose={() => setOpening(false)} />
      ) : (
        <Button variant="outline" onClick={() => setOpening(true)}>
          Activar una emergencia
        </Button>
      )}
    </section>
  )
}

function Led({
  emergency: { id, title, openedAt, closedAt, summary },
}: {
  emergency: LedEmergency
}) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-4 py-5">
      <div className="min-w-0 space-y-1">
        <h3 className="text-lg font-semibold break-words">{title}</h3>
        <p className="text-muted-foreground">
          {closedAt
            ? `Del ${formatDate(dayOf(openedAt))} al ${formatDate(dayOf(closedAt))}`
            : `Activa desde el ${formatDate(dayOf(openedAt))}`}
        </p>
        {summary && (
          <p>
            Respuestas «Estoy bien»: {summary.safe}. Pidieron ayuda:{" "}
            {summary.asked}. Recibieron ayuda: {summary.helped}. En total,{" "}
            {countPeople(summary.people)}. Ofrecieron ayuda: {summary.offers}.
          </p>
        )}
      </div>
      {!closedAt && (
        <Link
          to={`/emergencias/${id}`}
          aria-label={`Dirigir ${title}`}
          className={cn(buttonVariants())}
        >
          Dirigir
        </Link>
      )}
    </li>
  )
}
