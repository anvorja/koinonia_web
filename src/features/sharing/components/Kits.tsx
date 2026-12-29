import { useState } from "react"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { FormResult } from "@/components/FormResult"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { askForKit, deleteKit } from "@/features/sharing/api/store"
import type { Kit, KitLine, Lot } from "@/features/sharing/api/store"
import { KitForm } from "@/features/sharing/components/KitForm"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"
import { useKits } from "@/features/sharing/hooks/useStore"
import { amountOf, nameOf } from "@/features/sharing/storeLabels"

/** For how many families there is enough. The office writes what each one receives. */
export function Kits({ lots, officer }: { lots: Lot[]; officer: boolean }) {
  const [writing, setWriting] = useState(false)
  const query = useKits()
  return (
    <section className="max-w-3xl space-y-5">
      <div className="max-w-prose space-y-2">
        <h2 className="text-xl font-semibold">Mercados por familia</h2>
        <p className="text-muted-foreground">
          Para cuántas familias alcanza lo que hay y qué falta para las demás.
        </p>
      </div>
      {officer &&
        (writing ? (
          <KitForm lots={lots} onClose={() => setWriting(false)} />
        ) : (
          <Button variant="go" onClick={() => setWriting(true)}>
            Nuevo mercado
          </Button>
        ))}
      <QueryState
        query={query}
        empty={
          officer
            ? "Escribe qué recibe cada familia y te decimos para cuántas alcanza."
            : "La oficina todavía no ha escrito qué recibe cada familia."
        }
      >
        {(kits) => (
          <>
            <ul className="divide-y panel px-5">
              {kits.map((kit) => (
                <KitItem key={kit.id} kit={kit} lots={lots} officer={officer} />
              ))}
            </ul>
            {kits.length > 1 && (
              <p className="max-w-prose text-muted-foreground">
                Cada mercado se calcula por separado. Si dos llevan lo mismo, no
                sumes sus familias.
              </p>
            )}
          </>
        )}
      </QueryState>
    </section>
  )
}

const describeStock = ({ measure, have, missing }: KitLine) =>
  missing > 0
    ? `Hay ${have.toLocaleString("es-CO")}. Falta: ${amountOf(measure, missing)}`
    : `Hay ${have.toLocaleString("es-CO")}. Alcanza`

function KitItem({
  kit,
  lots,
  officer,
}: {
  kit: Kit
  lots: Lot[]
  officer: boolean
}) {
  const [open, setOpen] = useState<"change" | "ask" | "remove" | null>(null)
  const ask = useSharingChange(askForKit)
  const remove = useSharingChange(deleteKit)
  const close = () => setOpen(null)
  const { name, families, complete, lines } = kit
  const missing = lines.filter((line) => line.missing > 0)
  if (open === "change")
    return (
      <li className="py-5">
        <KitForm kit={kit} lots={lots} onClose={close} />
      </li>
    )
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="font-semibold break-words">{name}</h3>
        <p className="text-lg tabular-nums">
          Alcanza para{" "}
          <strong>
            {complete.toLocaleString("es-CO")} de{" "}
            {families.toLocaleString("es-CO")}
          </strong>{" "}
          {families === 1 ? "familia" : "familias"}
        </p>
      </div>
      <ul className="space-y-3">
        {lines.map((line, index) => (
          <li
            key={index}
            className="grid gap-x-6 sm:grid-cols-[1fr_auto] sm:items-baseline"
          >
            <span className="break-words">
              {nameOf(line)}: {amountOf(line.measure, line.quantity)} por
              familia
            </span>
            <span
              className={
                line.missing > 0
                  ? "font-medium tabular-nums"
                  : "text-muted-foreground tabular-nums"
              }
            >
              {describeStock(line)}
            </span>
          </li>
        ))}
      </ul>
      {complete > 0 && (
        <p className="text-muted-foreground">
          Para entregarlos, usa «Nueva entrega» y elige este mercado.
        </p>
      )}
      <FormResult
        error={null}
        done={ask.isSuccess && "Ya aparece en «Qué se necesita hoy»."}
      />
      {officer && (
        <div className="flex flex-wrap gap-3">
          {missing.length > 0 && (
            <Button
              variant="go"
              aria-label={`Pedir lo que falta: ${name}`}
              onClick={() => setOpen("ask")}
            >
              Pedir lo que falta
            </Button>
          )}
          <Button
            variant="outline"
            aria-label={`Cambiar: ${name}`}
            onClick={() => setOpen("change")}
          >
            Cambiar
          </Button>
          <Button
            variant="ghost"
            aria-label={`Quitar: ${name}`}
            onClick={() => setOpen("remove")}
          >
            Quitar
          </Button>
        </div>
      )}
      {open === "ask" && (
        <ConfirmPanel
          label="Pedir lo que falta"
          message={`Cualquier persona leerá en «Qué se necesita hoy» que hace falta: ${missing
            .map((line) => line.name)
            .join(
              ", "
            )}. No se muestran cantidades. Si esas categorías ya tienen una nota, se reemplaza.`}
          confirmLabel="Pedirlo"
          pendingLabel="Publicando…"
          pending={ask.isPending}
          error={ask.error}
          onConfirm={() => ask.mutate(kit.id, { onSuccess: close })}
          onCancel={close}
        />
      )}
      {open === "remove" && (
        <ConfirmPanel
          danger
          label={`Quitar ${name}`}
          message="Se borra esta lista. Lo que hay en el inventario no cambia."
          confirmLabel="Quitar"
          pendingLabel="Quitando…"
          pending={remove.isPending}
          error={remove.error}
          onConfirm={() => remove.mutate(kit.id, { onSuccess: close })}
          onCancel={close}
        />
      )}
    </li>
  )
}
