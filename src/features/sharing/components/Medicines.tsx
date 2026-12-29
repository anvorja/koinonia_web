import { useState } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { checkMedicine } from "@/features/sharing/api/sharing"
import type { MedicineToCheck } from "@/features/sharing/api/sharing"
import { ReasonForm } from "@/features/sharing/components/ReasonForm"
import {
  useMedicines,
  useSharingChange,
} from "@/features/sharing/hooks/useSharing"
import { formatDate } from "@/lib/dates"

/** Only for who a pastor cleared, and only when there is something to do. */
export function Medicines() {
  const { data } = useMedicines()
  if (!data?.cleared) return null
  return (
    <section className="max-w-3xl space-y-4">
      <h2 className="text-xl font-semibold">Medicinas por revisar</h2>
      {data.waiting.length === 0 ? (
        <p className="text-muted-foreground">
          Por ahora no hay. Te avisamos cuando llegue alguna a la iglesia.
        </p>
      ) : (
        <ul className="divide-y panel px-5">
          {data.waiting.map((medicine) => (
            <MedicineItem key={medicine.id} medicine={medicine} />
          ))}
        </ul>
      )}
    </section>
  )
}

function MedicineItem({ medicine }: { medicine: MedicineToCheck }) {
  const [refusing, setRefusing] = useState(false)
  const [prescription, setPrescription] = useState(medicine.prescription)
  const check = useSharingChange(checkMedicine)
  const { id } = medicine
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="font-semibold break-words">{medicine.title}</h3>
        <p>Vence el {formatDate(medicine.expiresOn)}</p>
        {medicine.details && (
          <p className="max-w-prose break-words whitespace-pre-line">
            {medicine.details}
          </p>
        )}
      </div>
      {refusing ? (
        <ReasonForm
          label="Por qué no se puede entregar"
          help="Lo lee quien la donó."
          action="No se puede entregar"
          change={check}
          onSend={(reason) => check.mutate({ id, good: false, reason })}
          onClose={() => setRefusing(false)}
        />
      ) : (
        <>
          <Check
            label="Exige fórmula médica"
            help={
              medicine.prescription
                ? "Lo dijo quien la donó."
                : "Márcalo si es un antibiótico u otra que la exija."
            }
            checked={prescription}
            // Who gave it already said so, and nobody makes it easier to get.
            onChange={(checked) =>
              setPrescription(checked || medicine.prescription)
            }
          />
          <FormResult error={check.error} />
          <div className="flex flex-wrap gap-3">
            <Button
              variant="go"
              aria-label={`Está bien: ${medicine.title}`}
              disabled={check.isPending}
              onClick={() => check.mutate({ id, good: true, prescription })}
            >
              Está bien
            </Button>
            <Button
              variant="outline"
              aria-label={`No se puede entregar: ${medicine.title}`}
              onClick={() => {
                check.reset()
                setRefusing(true)
              }}
            >
              No se puede entregar
            </Button>
          </div>
        </>
      )}
    </li>
  )
}
