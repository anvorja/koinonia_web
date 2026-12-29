import { cn } from "@/lib/utils"
import { useState } from "react"
import type { FormEvent } from "react"
import { Link, useNavigate } from "react-router"
import { FormResult } from "@/components/FormResult"
import { QueryState } from "@/components/QueryState"
import { Button, buttonVariants } from "@/components/ui/button"
import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import {
  deliverToInstitution,
  deliverWithin,
} from "@/features/sharing/api/store"
import type { Lot } from "@/features/sharing/api/store"
import { KitPicker } from "@/features/sharing/components/KitPicker"
import {
  LotPicker,
  pickedOf,
  wishesOf,
} from "@/features/sharing/components/LotPicker"
import type { Picked } from "@/features/sharing/components/LotPicker"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"
import { useDeliveries } from "@/features/sharing/hooks/useStore"
import { dayOf, formatDate } from "@/lib/dates"

export function Deliveries({ lots, health }: { lots: Lot[]; health: boolean }) {
  const [writing, setWriting] = useState(false)
  const query = useDeliveries()
  return (
    <section className="max-w-3xl space-y-5">
      <h2 className="text-xl font-semibold">Entregas hechas</h2>
      {writing ? (
        <DeliveryForm
          lots={lots}
          health={health}
          onClose={() => setWriting(false)}
        />
      ) : (
        <Button variant="go" onClick={() => setWriting(true)}>
          Nueva entrega
        </Button>
      )}
      <QueryState
        query={query}
        empty="Todavía no hay entregas a instituciones ni jornadas."
      >
        {(items) => (
          <ul className="divide-y panel px-5">
            {items.map((each) => (
              <li
                key={each.id}
                className="flex flex-wrap items-center justify-between gap-4 py-5"
              >
                <div className="min-w-0 space-y-1">
                  <h3 className="font-semibold break-words">
                    {each.destination}
                  </h3>
                  <p className="text-muted-foreground">
                    {each.kind === "INSTITUTION"
                      ? `Acta ${each.number}`
                      : "Dentro de la iglesia"}
                    , {formatDate(dayOf(each.createdAt))}
                  </p>
                </div>
                <Link
                  to={`/donaciones/inventario/${each.id}`}
                  aria-label={`Ver acta: ${each.destination}`}
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Ver acta
                </Link>
              </li>
            ))}
          </ul>
        )}
      </QueryState>
    </section>
  )
}

function DeliveryForm({
  lots,
  health,
  onClose,
}: {
  lots: Lot[]
  health: boolean
  onClose: () => void
}) {
  const [data, setData] = useState({
    kind: "institution",
    institution: "",
    recipient: "",
    role: "",
    purpose: "",
  })
  const [picked, setPicked] = useState<Picked>({})
  const navigate = useNavigate()
  const outside = data.kind === "institution"
  // A medicine for many is only for the health team, and never one with prescription.
  const offered = outside
    ? lots
    : lots.filter(
        ({ category, prescription }) =>
          category !== "MEDICINES" || (health && !prescription)
      )
  const lines = wishesOf(picked).filter(({ lotId }) =>
    offered.some(({ id }) => id === lotId)
  )
  const deliver = useSharingChange(() => {
    const { institution, recipient, role, purpose } = data
    return outside
      ? deliverToInstitution({ institution, recipient, role, lines })
      : deliverWithin({ purpose, lines })
  })
  const change = (changed: Partial<typeof data>) => {
    setData({ ...data, ...changed })
    deliver.reset()
  }
  const complete =
    lines.length > 0 &&
    (outside
      ? data.institution.trim() && data.recipient.trim() && data.role.trim()
      : data.purpose.trim())
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (complete && !deliver.isPending)
      deliver.mutate(undefined, {
        onSuccess: ({ id }) => void navigate(`/donaciones/inventario/${id}`),
      })
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Nueva entrega"
      className="max-w-xl space-y-5"
    >
      <LabeledSelect
        label="Para quién es"
        value={data.kind}
        onChange={(event) => change({ kind: event.target.value })}
      >
        <option value="institution">A una institución pública</option>
        <option value="internal">Dentro de la iglesia</option>
      </LabeledSelect>
      {outside ? (
        <>
          <LabeledInput
            label="Institución"
            maxLength={120}
            autoComplete="off"
            value={data.institution}
            onChange={(event) => change({ institution: event.target.value })}
          />
          <LabeledInput
            label="Nombre de quien recibe"
            maxLength={120}
            autoComplete="off"
            value={data.recipient}
            onChange={(event) => change({ recipient: event.target.value })}
          />
          <LabeledInput
            label="Cargo de quien recibe"
            maxLength={120}
            autoComplete="off"
            help="El nombre, el cargo y la entidad quedan en el acta durante 5 años. Díselo a la persona."
            value={data.role}
            onChange={(event) => change({ role: event.target.value })}
          />
        </>
      ) : (
        <LabeledInput
          label="Para qué fue"
          maxLength={120}
          autoComplete="off"
          help="Por ejemplo, jornada del sábado. No escribas nombres de personas."
          value={data.purpose}
          onChange={(event) => change({ purpose: event.target.value })}
        />
      )}
      <KitPicker
        onPick={(wishes) => {
          setPicked(pickedOf(wishes))
          deliver.reset()
        }}
      />
      <LotPicker
        lots={offered}
        picked={picked}
        onChange={(next) => {
          setPicked(next)
          deliver.reset()
        }}
      />
      <FormResult error={deliver.error} />
      <FormActions
        label={deliver.isPending ? "Guardando…" : "Registrar la entrega"}
        disabled={deliver.isPending || !complete}
        onClose={onClose}
      />
    </form>
  )
}
