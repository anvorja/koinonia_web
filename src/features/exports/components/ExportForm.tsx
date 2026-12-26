import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledTextarea } from "@/components/ui/labeled"
import type { ExportField } from "@/features/exports/api/exports"
import { useExportPeople } from "@/features/exports/hooks/useExports"
import { fieldLabels } from "@/features/exports/labels"
import type { Membership } from "@/features/people/api/people"
import { membershipLabels } from "@/features/people/labels"

export function ExportForm() {
  const [reason, setReason] = useState("")
  const [memberships, setMemberships] = useState<Membership[]>([])
  const [fields, setFields] = useState<ExportField[]>([])
  const take = useExportPeople()
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!take.isPending) take.mutate({ reason, memberships, fields })
  }
  return (
    <form
      onSubmit={submit}
      onChange={() => take.reset()}
      className="space-y-6 lg:rounded-2xl lg:bg-card lg:p-8"
    >
      <LabeledTextarea
        label="Para qué necesitas la lista"
        help="Queda registrado con tu nombre."
        required
        minLength={10}
        maxLength={300}
        rows={2}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
      />
      <Choices
        legend="A quiénes incluir"
        labels={membershipLabels}
        chosen={memberships}
        onChange={setMemberships}
      />
      <Choices
        legend="Qué datos, además del nombre"
        labels={fieldLabels}
        chosen={fields}
        onChange={setFields}
      />
      <p className="max-w-prose text-muted-foreground">
        Solo salen personas que sabemos mayores de edad. Si alguien no permite
        que la iglesia le escriba, su correo sale vacío.
      </p>
      <Button type="submit" disabled={!memberships.length || take.isPending}>
        {take.isPending ? "Preparando el archivo…" : "Descargar la lista"}
      </Button>
      <FormResult
        error={take.error}
        done={
          take.isSuccess &&
          "Lista descargada. Guárdala donde solo la veas tú y bórrala al terminar."
        }
      />
    </form>
  )
}

function Choices<T extends string>({
  legend,
  labels,
  chosen,
  onChange,
}: {
  legend: string
  labels: Record<T, string>
  chosen: T[]
  onChange: (chosen: T[]) => void
}) {
  return (
    <fieldset>
      <legend className="font-medium">{legend}</legend>
      <div className="mt-1 grid gap-x-6 sm:grid-cols-2">
        {(Object.keys(labels) as T[]).map((each) => (
          <Check
            key={each}
            label={labels[each]}
            checked={chosen.includes(each)}
            onChange={(checked) =>
              onChange(
                checked
                  ? [...chosen, each]
                  : chosen.filter((other) => other !== each)
              )
            }
          />
        ))}
      </div>
    </fieldset>
  )
}
