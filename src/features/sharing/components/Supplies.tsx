import { cn } from "@/lib/utils"
import { useState } from "react"
import { Link } from "react-router"
import { Button, buttonVariants } from "@/components/ui/button"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { withdrawSupplies } from "@/features/sharing/api/store"
import type { OwnOffer } from "@/features/sharing/api/store"
import { BringForm } from "@/features/sharing/components/BringForm"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"
import { useOwnOffers, useStoreAccess } from "@/features/sharing/hooks/useStore"
import { describeOffer, describeSupply } from "@/features/sharing/storeLabels"

/** What people bring in quantity, for the inventory of the church. */
export function Supplies({ ready }: { ready: boolean }) {
  const [writing, setWriting] = useState(false)
  const { data: offers } = useOwnOffers()
  return (
    <section className="space-y-5">
      <div className="max-w-prose space-y-2">
        <h2 className="text-xl font-semibold">Insumos para la iglesia</h2>
        <p>
          Ropa, alimentos no perecederos, agua, aseo, colchonetas, medicinas y
          más. La iglesia los guarda y los reparte.
        </p>
      </div>
      {writing ? (
        <BringForm onClose={() => setWriting(false)} />
      ) : (
        <div className="flex flex-wrap gap-3">
          {ready && (
            <Button variant="go" onClick={() => setWriting(true)}>
              Traer insumos
            </Button>
          )}
          <Link
            to="/se-necesita"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Qué se necesita hoy
          </Link>
        </div>
      )}
      {offers && offers.length > 0 && (
        <ul aria-label="Lo que traes" className="max-w-3xl divide-y panel px-5">
          {offers.map((offer) => (
            <OfferRow key={offer.id} offer={offer} />
          ))}
        </ul>
      )}
    </section>
  )
}

function OfferRow({ offer }: { offer: OwnOffer }) {
  const withdraw = useSharingChange(withdrawSupplies)
  return (
    <li className="space-y-3 py-5">
      <div className="space-y-1">
        <h3 className="font-semibold break-words">{describeSupply(offer)}</h3>
        <p className="break-words text-muted-foreground">
          {describeOffer(offer)}
        </p>
      </div>
      {offer.status === "EXPECTED" && (
        <ConfirmAction
          label="Ya no lo traigo"
          message={`Quitamos «${offer.name}» de la lista de lo que esperamos.`}
          confirmLabel="Sí, quitarlo"
          pendingLabel="Quitando…"
          change={withdraw}
          onConfirm={() => withdraw.mutate(offer.id)}
        />
      )}
    </li>
  )
}

/** Only for who a pastor let work in the inventory, and for the office. */
export function StoreLink() {
  const { data } = useStoreAccess()
  if (!data?.works) return null
  return (
    <section className="max-w-prose space-y-4">
      <h2 className="text-xl font-semibold">Inventario de donaciones</h2>
      <p>
        {data.waiting > 0
          ? `Hay ${data.waiting} por atender.`
          : "Por ahora no hay nada por atender."}
      </p>
      <Link
        to="/donaciones/inventario"
        className={cn(buttonVariants({ variant: "secondary" }))}
      >
        Abrir el inventario
      </Link>
    </section>
  )
}
