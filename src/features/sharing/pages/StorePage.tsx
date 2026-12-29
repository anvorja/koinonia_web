import { useState } from "react"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { LabeledSelect } from "@/components/ui/labeled"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { refuseSupplies } from "@/features/sharing/api/store"
import type {
  Category,
  ExpectedOffer,
  Lot,
  StoreAccess,
} from "@/features/sharing/api/store"
import { ArrivalForm } from "@/features/sharing/components/ArrivalForm"
import { Deliveries } from "@/features/sharing/components/Deliveries"
import { Handovers } from "@/features/sharing/components/Handovers"
import { Kits } from "@/features/sharing/components/Kits"
import { LotItem } from "@/features/sharing/components/LotItem"
import { ReasonForm } from "@/features/sharing/components/ReasonForm"
import { WantedDesk } from "@/features/sharing/components/WantedDesk"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"
import { useStore, useStoreAccess } from "@/features/sharing/hooks/useStore"
import {
  categories,
  categoryList,
  describeSupply,
} from "@/features/sharing/storeLabels"
import { dayOf, formatDate } from "@/lib/dates"

/** For the office and for who a pastor let work in the inventory. Each one sees what is theirs. */
export function StorePage() {
  const { data, error, refetch } = useStoreAccess()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Inventario de donaciones"
        description="Lo que llega, lo que hay y lo que sale."
      />
      {error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : !data ? (
        <p role="status">Cargando…</p>
      ) : (
        <RoleOnly
          allowed={data.works}
          denied="El inventario es para la oficina y para quienes un pastor autorizó."
        >
          <Store access={data} />
        </RoleOnly>
      )}
    </div>
  )
}

function Store({ access }: { access: StoreAccess }) {
  const { data, error, refetch } = useStore()
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  const allowed = categoryList.filter(
    (category) =>
      access.officer ||
      (category === "MEDICINES" ? access.health : access.keeper)
  )
  return (
    <div className="space-y-12">
      {(access.officer || access.keeper) && (
        <section className="max-w-3xl space-y-4">
          <h2 className="text-xl font-semibold">Por llegar</h2>
          {data.offers.length === 0 ? (
            <p className="panel px-5 py-6 text-muted-foreground">
              Nadie ha dicho que trae algo.
            </p>
          ) : (
            <ul className="divide-y panel px-5">
              {data.offers.map((offer) => (
                <OfferItem key={offer.id} offer={offer} allowed={allowed} />
              ))}
            </ul>
          )}
        </section>
      )}
      <Handovers />
      <Shelves lots={data.lots} allowed={allowed} health={access.health} />
      {(access.officer || access.keeper) && (
        <Kits lots={data.lots} officer={access.officer} />
      )}
      <Deliveries lots={data.lots} health={access.health} />
      {access.officer && <WantedDesk lots={data.lots} />}
    </div>
  )
}

function OfferItem({
  offer,
  allowed,
}: {
  offer: ExpectedOffer
  allowed: Category[]
}) {
  const [open, setOpen] = useState<"yes" | "no" | null>(null)
  const refuse = useSharingChange(refuseSupplies)
  const close = () => setOpen(null)
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="font-semibold break-words">{describeSupply(offer)}</h3>
        <p className="break-words text-muted-foreground">
          Lo trae {offer.giver ?? "alguien sin nombre"}. Avisó el{" "}
          {formatDate(dayOf(offer.createdAt))}.
        </p>
      </div>
      {offer.mine ? (
        <p className="text-muted-foreground">
          Es tuyo. Lo recibe otra persona.
        </p>
      ) : open === "yes" ? (
        <ArrivalForm offer={offer} allowed={allowed} onClose={close} />
      ) : open === "no" ? (
        <ReasonForm
          label="Por qué no se puede recibir"
          help="Lo lee quien lo trae."
          action="No recibir"
          change={refuse}
          onSend={(reason) => refuse.mutate({ id: offer.id, reason })}
          onClose={close}
        />
      ) : (
        <div className="flex flex-wrap gap-3">
          <Button
            variant="go"
            aria-label={`Ya llegó: ${offer.name}`}
            onClick={() => setOpen("yes")}
          >
            Ya llegó
          </Button>
          <Button
            variant="outline"
            aria-label={`No recibir: ${offer.name}`}
            onClick={() => setOpen("no")}
          >
            No recibir
          </Button>
        </div>
      )}
    </li>
  )
}

function Shelves({
  lots,
  allowed,
  health,
}: {
  lots: Lot[]
  allowed: Category[]
  health: boolean
}) {
  const [writing, setWriting] = useState(false)
  const [only, setOnly] = useState<Category | "">("")
  const present = allowed.filter((category) =>
    lots.some((lot) => lot.category === category)
  )
  // The last one of a category may have left.
  const shown = present.filter(
    (category) => category === only || !present.includes(only as Category)
  )
  return (
    <section className="max-w-3xl space-y-5">
      <h2 className="text-xl font-semibold">En la iglesia</h2>
      {writing ? (
        <ArrivalForm allowed={allowed} onClose={() => setWriting(false)} />
      ) : (
        <Button variant="go" onClick={() => setWriting(true)}>
          Anotar lo que llegó
        </Button>
      )}
      {present.length === 0 && (
        <p className="panel px-5 py-6 text-muted-foreground">
          El inventario está vacío.
        </p>
      )}
      {present.length > 1 && (
        <div className="max-w-sm">
          <LabeledSelect
            label="Ver solo"
            value={present.includes(only as Category) ? only : ""}
            onChange={(event) => setOnly(event.target.value as Category | "")}
          >
            <option value="">Todas las categorías</option>
            {present.map((category) => (
              <option key={category} value={category}>
                {categories[category].label}
              </option>
            ))}
          </LabeledSelect>
        </div>
      )}
      {shown.map((category) => (
        <div key={category} className="space-y-3">
          <h3 className="font-semibold text-muted-foreground">
            {categories[category].label}
          </h3>
          <ul className="divide-y panel px-5">
            {lots
              .filter((lot) => lot.category === category)
              .map((lot) => (
                <LotItem key={lot.id} lot={lot} health={health} />
              ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
