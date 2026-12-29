import { useState } from "react"
import type { FormEvent, ReactNode } from "react"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledTextarea } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import {
  publishOffer,
  receiveGift,
  returnOffer,
  reviewLoanProblem,
} from "@/features/sharing/api/sharing"
import type {
  LoanProblem,
  OfferedGift,
  OfferedThing,
} from "@/features/sharing/api/sharing"
import { AskedNeedItem } from "@/features/sharing/components/AskedNeedItem"
import { ReasonForm } from "@/features/sharing/components/ReasonForm"
import {
  useSharingChange,
  useSharingDesk,
} from "@/features/sharing/hooks/useSharing"
import { useAuth } from "@/hooks/useAuth"
import { dayOf, formatDate } from "@/lib/dates"

export function SharingDeskPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Donaciones y préstamos"
        description="No le digas a quien donó quién lo recibió, ni al revés. Queda registro cada vez que abres esta lista."
      />
      <RoleOnly
        allowed={account?.attendsNeeds}
        denied="Solo los pastores y la secretaría atienden las donaciones."
      >
        <Desk />
      </RoleOnly>
    </div>
  )
}

function Desk() {
  const { data, error, refetch } = useSharingDesk()
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  const gifts = data.gifts.filter(({ status }) => status === "WAITING")
  const published = data.gifts.filter(({ status }) => status !== "WAITING")
  return (
    <div className="space-y-12">
      {data.problems.length > 0 && (
        <List title="Préstamos con problemas">
          {data.problems.map((problem) => (
            <ProblemItem key={problem.id} problem={problem} />
          ))}
        </List>
      )}
      <List title="Por publicar" empty="No hay nada por leer.">
        {gifts.map((gift) => (
          <OfferItem key={gift.id} kind="gifts" offer={gift} by={gift.giver} />
        ))}
        {data.things.map((thing) => (
          <OfferItem
            key={thing.id}
            kind="things"
            offer={thing}
            by={thing.owner}
          />
        ))}
      </List>
      <List title="Personas que piden ayuda" empty="Nadie está esperando.">
        {data.needs.map((need) => (
          <AskedNeedItem
            key={`${need.id}-${need.version}`}
            need={need}
            gifts={published}
          />
        ))}
      </List>
      <List
        title="Donaciones publicadas"
        empty="No hay donaciones publicadas."
        note={
          !data.medicinesChecked &&
          "Nadie puede revisar medicinas todavía, así que no se puede entregar ninguna. Un pastor autoriza a una persona del área de la salud en «Tareas delicadas»."
        }
      >
        {published.map((gift) => (
          <GiftItem key={`${gift.id}-${gift.version}`} gift={gift} />
        ))}
      </List>
    </div>
  )
}

function List({
  title,
  empty,
  note,
  children,
}: {
  title: string
  empty?: string
  note?: string | false
  children: ReactNode
}) {
  const items = [children].flat(2)
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">{title}</h2>
      {note && <p className="max-w-prose font-medium">{note}</p>}
      {items.length > 0 ? (
        <ul className="max-w-3xl divide-y panel px-5">{children}</ul>
      ) : (
        <p className="text-muted-foreground">{empty}</p>
      )}
    </section>
  )
}

function OfferItem({
  kind,
  offer,
  by,
}: {
  kind: "gifts" | "things"
  offer: OfferedGift | OfferedThing
  by: string | null
}) {
  const [refusing, setRefusing] = useState(false)
  const publish = useSharingChange(publishOffer)
  const refuse = useSharingChange(returnOffer)
  const known = { kind, id: offer.id, version: offer.version }
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="font-semibold break-words">{offer.title}</h3>
        <p>
          {kind === "gifts" ? "Lo dona" : "Lo presta"} {by ?? "Sin nombre"},
          desde el {formatDate(dayOf(offer.createdAt))}
        </p>
        {offer.details && (
          <p className="max-w-prose break-words whitespace-pre-line">
            {offer.details}
          </p>
        )}
        {"conditions" in offer && (
          <p className="max-w-prose break-words whitespace-pre-line">
            Condiciones: {offer.conditions}
          </p>
        )}
        {"expiresOn" in offer && offer.expiresOn && (
          <MedicineLine gift={offer} />
        )}
      </div>
      {offer.mine ? (
        <Mine />
      ) : refusing ? (
        <ReasonForm
          label="Por qué no se recibe"
          help="Lo lee quien lo ofreció."
          action="No recibir"
          change={refuse}
          onSend={(reason) => refuse.mutate({ ...known, reason })}
          onClose={() => setRefusing(false)}
        />
      ) : (
        <>
          <FormResult error={publish.error} />
          <div className="flex flex-wrap gap-3">
            <Button
              variant="go"
              aria-label={`Publicar: ${offer.title}`}
              disabled={publish.isPending}
              onClick={() => publish.mutate(known)}
            >
              Publicar
            </Button>
            <Button
              variant="outline"
              aria-label={`No recibir: ${offer.title}`}
              onClick={() => setRefusing(true)}
            >
              No recibir
            </Button>
          </div>
        </>
      )}
    </li>
  )
}

const Mine = () => (
  <p className="text-muted-foreground">
    Es tuyo. Lo atiende otra persona de la oficina.
  </p>
)

function MedicineLine({ gift }: { gift: OfferedGift }) {
  return (
    <p>
      Medicina. Vence el {formatDate(gift.expiresOn ?? "")}.
      {gift.prescription && " Exige fórmula médica."} La comunidad no la ve.
    </p>
  )
}

function GiftItem({ gift }: { gift: OfferedGift }) {
  const [refusing, setRefusing] = useState(false)
  const receive = useSharingChange(receiveGift)
  const refuse = useSharingChange(returnOffer)
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="font-semibold break-words">{gift.title}</h3>
        <p className="font-medium">
          {gift.status === "ASSIGNED"
            ? "Ya tiene a quién entregarse"
            : "Disponible"}
          .{" "}
          {!gift.atChurch
            ? "Todavía no llega a la iglesia."
            : gift.expiresOn && !gift.checked
              ? "Falta que la revise la persona del área de la salud."
              : "Está en la iglesia."}
        </p>
        <p>Lo dona {gift.giver ?? "Sin nombre"}</p>
        {gift.details && (
          <p className="max-w-prose break-words whitespace-pre-line">
            {gift.details}
          </p>
        )}
        {gift.expiresOn && <MedicineLine gift={gift} />}
      </div>
      {refusing ? (
        <ReasonForm
          label="Por qué no se recibe"
          help="Lo lee quien lo ofreció. Si alguien lo esperaba, vuelve a la lista de espera."
          action="No recibir"
          change={refuse}
          onSend={(reason) =>
            refuse.mutate({
              kind: "gifts",
              id: gift.id,
              version: gift.version,
              reason,
            })
          }
          onClose={() => setRefusing(false)}
        />
      ) : (
        <div className="flex flex-wrap gap-3">
          {!gift.atChurch && (
            <ConfirmAction
              label="Ya llegó a la iglesia"
              danger={false}
              message={
                gift.expiresOn
                  ? "Avisamos a la persona del área de la salud para que la revise."
                  : "Si ya tiene a quién entregarse, le avisamos que puede recogerlo."
              }
              confirmLabel="Sí, ya llegó"
              pendingLabel="Guardando…"
              change={receive}
              onConfirm={() => receive.mutate(gift)}
            />
          )}
          {!gift.mine && (
            <Button
              variant="outline"
              aria-label={`No recibir: ${gift.title}`}
              onClick={() => setRefusing(true)}
            >
              No recibir
            </Button>
          )}
        </div>
      )}
    </li>
  )
}

function ProblemItem({ problem }: { problem: LoanProblem }) {
  const [outcome, setOutcome] = useState("")
  const [ended, setEnded] = useState(false)
  const review = useSharingChange(reviewLoanProblem)
  const owner = problem.owner ?? "El dueño"
  const borrower = problem.borrower ?? "Quien lo pidió"
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!review.isPending) review.mutate({ id: problem.id, outcome, ended })
  }
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="font-semibold break-words">{problem.title}</h3>
        <p className="break-words">
          Es de {owner} y lo pidió {borrower}
        </p>
        <p className="max-w-prose break-words whitespace-pre-line">
          «{problem.text}»
        </p>
        <p className="text-muted-foreground">
          Lo contó {problem.fromOwner ? owner : borrower} el{" "}
          {formatDate(dayOf(problem.createdAt))}
        </p>
      </div>
      <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
        <LabeledTextarea
          label="Qué acordaron"
          rows={3}
          maxLength={500}
          help="Lo leen las dos personas."
          value={outcome}
          onChange={(event) => {
            setOutcome(event.target.value)
            review.reset()
          }}
        />
        {problem.out && (
          <Check
            label="El préstamo termina aquí"
            help="Márcalo si nada más debe devolverse."
            checked={ended}
            onChange={setEnded}
          />
        )}
        <FormResult error={review.error} />
        <FormActions
          label={review.isPending ? "Guardando…" : "Guardar y cerrar"}
          disabled={review.isPending || !outcome.trim()}
        />
      </form>
    </li>
  )
}
