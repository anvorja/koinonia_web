import { useState } from "react"
import type { ReactNode } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import {
  confirmNeed,
  withdrawGift,
  withdrawNeed,
  withdrawThing,
} from "@/features/sharing/api/sharing"
import type {
  OwnGift,
  OwnNeed,
  OwnSharing,
  OwnThing,
} from "@/features/sharing/api/sharing"
import { LoanItem } from "@/features/sharing/components/LoanItem"
import { ThingForm } from "@/features/sharing/components/ThingForm"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"
import {
  describeGift,
  describeNeed,
  describeThing,
} from "@/features/sharing/labels"
import { formatDate } from "@/lib/dates"

/** Only what the reader has: nobody needs a list of empty lists. */
export function OwnItems({ own }: { own: OwnSharing }) {
  // What was withdrawn stays only because of its loans.
  const things = own.things.filter(({ status }) => status !== "WITHDRAWN")
  const lists: { title: string; items: ReactNode[] }[] = [
    {
      title: "Te piden prestado",
      items: own.lent.map((loan) => (
        <LoanItem key={loan.id} loan={loan} lending />
      )),
    },
    {
      title: "Pediste prestado",
      items: own.borrowed.map((loan) => (
        <LoanItem key={loan.id} loan={loan} lending={false} />
      )),
    },
    {
      title: "Pediste a la iglesia",
      items: own.needs.map((need) => <NeedItem key={need.id} need={need} />),
    },
    {
      title: "Donaste",
      items: own.gifts.map((gift) => <GiftItem key={gift.id} gift={gift} />),
    },
    {
      title: "Prestas",
      items: things.map((thing) => (
        <ThingItem key={`${thing.id}-${thing.version}`} thing={thing} />
      )),
    },
  ].filter(({ items }) => items.length > 0)
  if (lists.length === 0) return null
  return (
    <section className="max-w-3xl space-y-6">
      <h2 className="text-xl font-semibold">Lo tuyo</h2>
      {lists.map(({ title, items }) => (
        <div key={title} className="space-y-2">
          <h3 className="font-semibold">{title}</h3>
          <ul className="divide-y panel px-5">{items}</ul>
        </div>
      ))}
    </section>
  )
}

function NeedItem({ need }: { need: OwnNeed }) {
  const confirm = useSharingChange(confirmNeed)
  const withdraw = useSharingChange(withdrawNeed)
  return (
    <li className="space-y-3 py-5">
      <div className="space-y-1">
        <h4 className="font-semibold break-words whitespace-pre-line">
          {need.what}
        </h4>
        <p className="max-w-prose font-medium break-words whitespace-pre-line">
          {describeNeed(need)}
        </p>
        {need.gift && need.gift !== need.what && (
          <p className="break-words">Para ti: {need.gift}</p>
        )}
        {need.status === "ASSIGNED" && need.prescription && (
          <p>Lleva tu fórmula médica vigente. No guardamos copia.</p>
        )}
      </div>
      <FormResult error={confirm.error} />
      <div className="flex flex-wrap gap-3">
        {need.status === "HANDED" && (
          <Button
            variant="go"
            disabled={confirm.isPending}
            onClick={() => confirm.mutate(need.id)}
          >
            Ya lo recibí
          </Button>
        )}
        {need.status !== "HANDED" && (
          <ConfirmAction
            label={
              need.status === "WAITING" || need.status === "ASSIGNED"
                ? "Ya no lo necesito"
                : "Quitar de la lista"
            }
            message="Borramos lo que pediste."
            confirmLabel="Sí, borrarlo"
            pendingLabel="Borrando…"
            change={withdraw}
            onConfirm={() => withdraw.mutate(need.id)}
          />
        )}
      </div>
    </li>
  )
}

function GiftItem({ gift }: { gift: OwnGift }) {
  const withdraw = useSharingChange(withdrawGift)
  return (
    <li className="space-y-3 py-5">
      <div className="space-y-1">
        <h4 className="font-semibold break-words">{gift.title}</h4>
        <p className="max-w-prose font-medium break-words whitespace-pre-line">
          {describeGift(gift)}
        </p>
        {gift.expiresOn && (
          <p>Medicina. Vence el {formatDate(gift.expiresOn)}</p>
        )}
      </div>
      {gift.status !== "HANDED" && (
        <ConfirmAction
          label="Retirar"
          message={
            gift.atChurch
              ? "Deja de estar disponible. Pasa por la iglesia a recogerlo."
              : "Deja de estar disponible y lo borramos."
          }
          confirmLabel="Sí, retirarlo"
          pendingLabel="Retirando…"
          change={withdraw}
          onConfirm={() => withdraw.mutate(gift.id)}
        />
      )}
    </li>
  )
}

function ThingItem({ thing }: { thing: OwnThing }) {
  const [changing, setChanging] = useState(false)
  const withdraw = useSharingChange(withdrawThing)
  return (
    <li className="space-y-3 py-5">
      <div className="space-y-1">
        <h4 className="font-semibold break-words">{thing.title}</h4>
        <p className="max-w-prose font-medium break-words whitespace-pre-line">
          {describeThing(thing)}
        </p>
      </div>
      {changing ? (
        <ThingForm thing={thing} onClose={() => setChanging(false)} />
      ) : (
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            aria-label={`Cambiar ${thing.title}`}
            onClick={() => setChanging(true)}
          >
            Cambiar
          </Button>
          <ConfirmAction
            label="Dejar de prestarlo"
            message="Nadie más podrá pedirlo y cancelamos lo que no se ha entregado. Si alguien lo tiene, ese préstamo sigue hasta que lo devuelva."
            confirmLabel="Sí, dejar de prestarlo"
            pendingLabel="Guardando…"
            change={withdraw}
            onConfirm={() => withdraw.mutate(thing.id)}
          />
        </div>
      )}
    </li>
  )
}
