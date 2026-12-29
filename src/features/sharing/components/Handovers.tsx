import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { FormActions } from "@/features/care/components/FormActions"
import { handSupplies } from "@/features/sharing/api/store"
import type { Handover } from "@/features/sharing/api/store"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"
import { useHandovers } from "@/features/sharing/hooks/useStore"
import { describeSupply } from "@/features/sharing/storeLabels"

export function Handovers() {
  const query = useHandovers()
  return (
    <section className="max-w-3xl space-y-4">
      <div className="max-w-prose space-y-2">
        <h2 className="text-xl font-semibold">Entregas a personas</h2>
        <p className="text-muted-foreground">
          No le cuentes a nadie quién recoge ni qué recibe. Queda registro cada
          vez que abres esta lista.
        </p>
      </div>
      <QueryState query={query} empty="No hay nada separado para recoger.">
        {(items) => (
          <ul className="divide-y panel px-5">
            {items.map((each) => (
              <HandoverItem key={each.needId} handover={each} />
            ))}
          </ul>
        )}
      </QueryState>
    </section>
  )
}

function HandoverItem({ handover }: { handover: Handover }) {
  const [open, setOpen] = useState(false)
  const person = handover.person ?? "Sin nombre"
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="font-semibold break-words">{person}</h3>
        <ul>
          {handover.lines.map((line, index) => (
            <li key={index} className="break-words">
              {describeSupply(line)}
            </li>
          ))}
        </ul>
      </div>
      {handover.mine ? (
        <p className="text-muted-foreground">
          Es para ti. Te lo entrega otra persona.
        </p>
      ) : !handover.able ? (
        <p className="text-muted-foreground">
          Lo entrega la persona del área de la salud.
        </p>
      ) : open ? (
        <HandForm handover={handover} onClose={() => setOpen(false)} />
      ) : (
        <Button
          variant="go"
          aria-label={`Ya se entregó a ${person}`}
          onClick={() => setOpen(true)}
        >
          Ya se entregó
        </Button>
      )}
    </li>
  )
}

function HandForm({
  handover: { needId, person, prescription, version },
  onClose,
}: {
  handover: Handover
  onClose: () => void
}) {
  const [seen, setSeen] = useState(false)
  const hand = useSharingChange(handSupplies)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!hand.isPending)
      hand.mutate(
        { needId, version, prescriptionSeen: seen },
        { onSuccess: onClose }
      )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={`Entregar a ${person ?? "la persona"}`}
      className="max-w-xl space-y-4"
    >
      <p>Confirma que {person ?? "la persona"} ya lo recibió.</p>
      {prescription && (
        <Check
          label="Vi la fórmula médica vigente"
          help="No le tomes foto ni guardes copia."
          checked={seen}
          onChange={(checked) => {
            setSeen(checked)
            hand.reset()
          }}
        />
      )}
      <FormResult error={hand.error} />
      <FormActions
        label={hand.isPending ? "Guardando…" : "Sí, ya se entregó"}
        disabled={hand.isPending || (prescription && !seen)}
        onClose={onClose}
      />
    </form>
  )
}
