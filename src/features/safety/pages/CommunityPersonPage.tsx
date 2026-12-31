import { cn } from "cn"
import { Link, useParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { buttonVariants } from "@/components/ui/button"
import { profileFacts } from "@/features/people/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { useLeaveWith } from "@/features/publishing/hooks/useDoneNotice"
import { blockPerson } from "@/features/safety/api/safety"
import type { CommunityPerson } from "@/features/safety/api/safety"
import { PersonTalents } from "@/features/talents/components/PersonTalents"
import {
  useCommunityPerson,
  useSafetyChange,
} from "@/features/safety/hooks/useSafety"
import { useAuth } from "@/hooks/useAuth"
import { useWatching } from "@/hooks/useWatching"

export function CommunityPersonPage() {
  const { id } = useParams()
  const person = useCommunityPerson(id)
  if (person.error) {
    return (
      <div className="space-y-4">
        <PageHeader title="Perfil de la comunidad" />
        <ErrorNotice
          error={person.error}
          onRetry={() => void person.refetch()}
        />
      </div>
    )
  }
  if (!person.data) return <p role="status">Cargando…</p>
  return <Profile person={person.data} />
}

function Profile({ person }: { person: CommunityPerson }) {
  const { account } = useAuth()
  const name = person.displayName ?? "Sin nombre"
  // The code is the end of the account id.
  const own =
    person.accountId.slice(-8).toUpperCase() === account?.code.toUpperCase()
  return (
    <div className="space-y-10">
      <PageHeader title={name} />
      <div className="max-w-prose space-y-2">
        {person.about && (
          <p className="text-lg break-words whitespace-pre-line">
            {person.about}
          </p>
        )}
        {profileFacts(person).map((fact) => (
          <p key={fact} className="break-words text-muted-foreground">
            {fact}
          </p>
        ))}
      </div>
      <PersonTalents accountId={person.accountId} name={name} own={own} />
      <section className="max-w-prose space-y-2 panel p-5">
        <h2 className="text-lg font-semibold">Qué revisó la iglesia</h2>
        <p>
          La iglesia verificó que esta cuenta es de quien dice ser. Eso no
          garantiza cómo actúa.
        </p>
        <p>
          No envíes dinero ni claves a nadie que te lo pida por aquí. Si algo te
          incomoda, denúncialo.
        </p>
      </section>
      {own ? (
        <p className="max-w-prose">
          Así te ve la comunidad. Solo pueden abrir esta página las personas
          verificadas.
        </p>
      ) : (
        <Actions person={person} name={name} />
      )}
    </div>
  )
}

function Actions({ person, name }: { person: CommunityPerson; name: string }) {
  const block = useSafetyChange(blockPerson)
  const watching = useWatching()
  const leave = useLeaveWith("/perfil/seguridad")
  return (
    <div className="flex flex-wrap gap-3">
      <Link
        to={`/perfil/seguridad/denunciar?persona=${person.accountId}`}
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        Denunciar
      </Link>
      {!watching && (
        <ConfirmAction
          label="Bloquear"
          message={`No verás el perfil de ${name} ni verá el tuyo. No le avisamos, y puedes desbloquear cuando quieras.`}
          confirmLabel="Sí, bloquear"
          pendingLabel="Bloqueando…"
          change={block}
          onConfirm={() =>
            block.mutate(person.accountId, {
              onSuccess: () => leave(`Bloqueaste a ${name}.`),
            })
          }
        />
      )}
    </div>
  )
}
