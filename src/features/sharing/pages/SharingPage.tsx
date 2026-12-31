import { cn } from "cn"
import { useState } from "react"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice, QueryState } from "@/components/QueryState"
import { WatchNotice } from "@/components/WatchNotice"
import { Button, buttonVariants } from "@/components/ui/button"
import { askForGift } from "@/features/sharing/api/sharing"
import type {
  AvailableThing,
  Catalogue,
  OwnSharing,
} from "@/features/sharing/api/sharing"
import { BorrowForm } from "@/features/sharing/components/BorrowForm"
import { GiveForm } from "@/features/sharing/components/GiveForm"
import { Medicines } from "@/features/sharing/components/Medicines"
import { NeedForm } from "@/features/sharing/components/NeedForm"
import { OwnItems } from "@/features/sharing/components/OwnItems"
import { StoreLink, Supplies } from "@/features/sharing/components/Supplies"
import { ThingForm } from "@/features/sharing/components/ThingForm"
import {
  useCatalogue,
  useOwnSharing,
  useSharingChange,
} from "@/features/sharing/hooks/useSharing"
import { daysOf } from "@/features/sharing/labels"
import { CommunityOnly } from "@/features/talents/components/CommunityOnly"
import { NeedNotice } from "@/features/volunteers/components/NeedNotice"
import { useWatching } from "@/hooks/useWatching"

export function SharingPage() {
  const watching = useWatching()
  return (
    <div className="space-y-10">
      <PageHeader
        title="Donaciones y préstamos"
        description="Da lo que ya no usas, pide lo que te hace falta y presta lo que otros necesitan por unos días. Solo cosas, nunca dinero."
      />
      <WatchNotice />
      <CommunityOnly>{watching ? <Watched /> : <Sharing />}</CommunityOnly>
    </div>
  )
}

/** What anyone may ask for. Who asked for something is only for the office. */
function Watched() {
  return (
    <div className="space-y-12">
      <Link
        to="/se-necesita"
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        Qué se necesita hoy
      </Link>
      <Gifts ready={false} own={[]} />
      <Things ready={false} />
    </div>
  )
}

function Sharing() {
  const own = useOwnSharing()
  if (own.error)
    return <ErrorNotice error={own.error} onRetry={() => void own.refetch()} />
  if (!own.data) return <p role="status">Cargando…</p>
  const ready = !own.data.requirement
  return (
    <div className="space-y-12">
      {own.data.requirement && (
        <NeedNotice
          need={own.data.requirement}
          purpose="donar, pedir o prestar"
        />
      )}
      <StoreLink />
      <Medicines />
      <OwnItems own={own.data} />
      <Supplies ready={ready} />
      <Gifts ready={ready} own={own.data.gifts} />
      <Things ready={ready} />
      <p className="max-w-prose text-muted-foreground">
        La iglesia no garantiza el estado de las cosas ni responde por daños.
      </p>
    </div>
  )
}

function Gifts({
  ready,
  own,
}: {
  ready: boolean
  own: Pick<OwnSharing["gifts"][number], "id">[]
}) {
  const [writing, setWriting] = useState<"give" | "need" | null>(null)
  const { data, error, refetch } = useCatalogue()
  const mine = new Set(own.map(({ id }) => id))
  const gifts = data?.gifts.filter(({ id }) => !mine.has(id))
  return (
    <section className="space-y-5">
      <div className="max-w-prose space-y-2">
        <h2 className="text-xl font-semibold">Cosas para alguien</h2>
        <p>
          Las cosas se dejan y se recogen en la iglesia. Quien da no sabe quién
          lo recibe, y nadie más ve lo que pides.
        </p>
      </div>
      {writing === "give" && <GiveForm onClose={() => setWriting(null)} />}
      {writing === "need" && <NeedForm onClose={() => setWriting(null)} />}
      {ready && !writing && (
        <div className="flex flex-wrap gap-3">
          <Button variant="go" onClick={() => setWriting("give")}>
            Donar algo
          </Button>
          <Button variant="outline" onClick={() => setWriting("need")}>
            Pedir algo que necesito
          </Button>
        </div>
      )}
      <QueryState
        query={{ data: gifts, error, refetch }}
        empty="Por ahora no hay cosas en la lista. Si necesitas algo, pídelo igual."
      >
        {(items) => (
          <ul className="max-w-3xl divide-y panel px-5">
            {items.map((gift) => (
              <GiftRow key={gift.id} gift={gift} ready={ready} />
            ))}
          </ul>
        )}
      </QueryState>
    </section>
  )
}

function GiftRow({
  gift: { id, title, details },
  ready,
}: {
  gift: Catalogue["gifts"][number]
  ready: boolean
}) {
  const ask = useSharingChange(askForGift)
  return (
    <li className="space-y-3 py-5">
      <div className="space-y-1">
        <h3 className="font-semibold break-words">{title}</h3>
        {details && (
          <p className="max-w-prose break-words whitespace-pre-line">
            {details}
          </p>
        )}
      </div>
      {ready && !ask.isSuccess && (
        <Button
          variant="outline"
          aria-label={`Lo necesito: ${title}`}
          disabled={ask.isPending}
          onClick={() =>
            ask.mutate({ giftId: id, what: null, medicine: false })
          }
        >
          {ask.isPending ? "Enviando…" : "Lo necesito"}
        </Button>
      )}
      <FormResult
        error={ask.error}
        done={
          ask.isSuccess &&
          "Listo. Un pastor o la secretaría te responde, y solo ellos lo ven."
        }
      />
    </li>
  )
}

function Things({ ready }: { ready: boolean }) {
  const [writing, setWriting] = useState(false)
  const { data, error, refetch } = useCatalogue()
  return (
    <section className="space-y-5">
      <div className="max-w-prose space-y-2">
        <h2 className="text-xl font-semibold">Préstamos</h2>
        <p>
          Quien presta pone las condiciones y decide. Los dos confirman la
          entrega y la devolución.
        </p>
      </div>
      {writing ? (
        <ThingForm onClose={() => setWriting(false)} />
      ) : (
        ready && (
          <Button variant="go" onClick={() => setWriting(true)}>
            Prestar algo
          </Button>
        )
      )}
      <QueryState
        query={{ data: data?.things, error, refetch }}
        empty="Por ahora nadie presta nada. Puedes ser la primera persona."
      >
        {(items) => (
          <ul className="max-w-3xl divide-y panel px-5">
            {items.map((thing) => (
              <ThingRow key={thing.id} thing={thing} ready={ready} />
            ))}
          </ul>
        )}
      </QueryState>
    </section>
  )
}

function ThingRow({ thing, ready }: { thing: AvailableThing; ready: boolean }) {
  const [asking, setAsking] = useState(false)
  return (
    <li className="space-y-3 py-5">
      <div className="space-y-1">
        <h3 className="font-semibold break-words">{thing.title}</h3>
        <p className="font-medium break-words">
          {thing.mine ? "Es tuyo" : `Lo presta ${thing.owner ?? "Sin nombre"}`}
        </p>
        {thing.details && (
          <p className="max-w-prose break-words whitespace-pre-line">
            {thing.details}
          </p>
        )}
        <p className="max-w-prose break-words whitespace-pre-line">
          Condiciones: {thing.conditions}
        </p>
        {thing.taken.length > 0 && (
          <p>Ocupado: {thing.taken.map(daysOf).join("; ")}</p>
        )}
      </div>
      {asking ? (
        <BorrowForm thing={thing} onClose={() => setAsking(false)} />
      ) : (
        ready &&
        !thing.mine && (
          <Button
            variant="outline"
            aria-label={`Pedir prestado: ${thing.title}`}
            onClick={() => setAsking(true)}
          >
            Pedir prestado
          </Button>
        )
      )}
    </li>
  )
}
