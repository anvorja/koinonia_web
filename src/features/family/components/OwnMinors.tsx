import { useState } from "react"
import { Button } from "@/components/ui/button"
import { withdrawMinor } from "@/features/family/api/family"
import type { OwnMinor } from "@/features/family/api/family"
import { MinorForm } from "@/features/family/components/MinorForm"
import { useFamilyChange } from "@/features/family/hooks/useFamily"
import { minorTieLabels } from "@/features/family/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { formatDate } from "@/lib/dates"

export function OwnMinors({
  minors,
  ready,
}: {
  minors: OwnMinor[]
  ready: boolean
}) {
  const [adding, setAdding] = useState(false)
  return (
    <section className="max-w-3xl space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold">Menores que representas</h2>
        <p className="max-w-prose">
          La iglesia revisa el documento antes de mostrarte su ficha. Termina el
          día en que cumple 18 años.
        </p>
      </div>
      {minors.length > 0 && (
        <ul className="divide-y rounded-2xl bg-card px-5">
          {minors.map((each) => (
            <MinorItem key={each.id} minor={each} />
          ))}
        </ul>
      )}
      {adding ? (
        <MinorForm onClose={() => setAdding(false)} />
      ) : (
        ready && (
          <Button variant="outline" onClick={() => setAdding(true)}>
            Agregar menor
          </Button>
        )
      )}
    </section>
  )
}

function MinorItem({ minor }: { minor: OwnMinor }) {
  const withdraw = useFamilyChange(withdrawMinor)
  const { id, kind, status, legalName, birthDate, answer } = minor
  const { attendingSince, baptizedOn } = minor
  return (
    <li className="space-y-3 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">{legalName}</h3>
        <p>Nació el {formatDate(birthDate)}</p>
        {attendingSince && <p>Asiste desde el {formatDate(attendingSince)}</p>}
        {baptizedOn && <p>Bautismo: {formatDate(baptizedOn)}</p>}
        <p className="text-muted-foreground">Tú eres: {minorTieLabels[kind]}</p>
        {status !== "CONFIRMED" && (
          <p className="max-w-prose font-medium break-words">
            {status === "OPEN"
              ? "Lleva a la secretaría el documento que lo demuestra, como el registro civil o la sentencia. No guardamos copia."
              : `La iglesia no pudo confirmarlo: ${answer}`}
          </p>
        )}
      </div>
      <ConfirmAction
        label={
          status === "OPEN"
            ? "Cancelar solicitud"
            : status === "CONFIRMED"
              ? "Dejar de representar"
              : "Borrar"
        }
        message={
          status === "CONFIRMED"
            ? `Ya no verás la ficha de ${legalName} y saldrá del hogar si lo agregaste. La iglesia conserva la ficha. Para borrarla, pídelo en «Tus datos».`
            : `Borraremos lo que escribiste de ${legalName}.`
        }
        confirmLabel="Sí, continuar"
        pendingLabel="Guardando…"
        change={withdraw}
        onConfirm={() => withdraw.mutate(id)}
      />
    </li>
  )
}
