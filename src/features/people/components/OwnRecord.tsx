import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import type { OfficialRecord } from "@/features/people/api/people"
import { EditableFacts } from "@/features/people/components/EditableFacts"
import { useUpdateOwnRecord } from "@/features/people/hooks/usePeopleData"
import { recordRows } from "@/features/people/labels"

/** What the church registered, for the person to check. */
export function OwnRecord({ record }: { record: OfficialRecord }) {
  const confirm = useUpdateOwnRecord()
  return (
    <>
      {!record.reviewed && (
        <p className="max-w-prose">
          La iglesia registró estos datos. Revísalos: puedes cambiar tu barrio y
          tu ocupación, y pedir más abajo que corrijan lo demás.
        </p>
      )}
      <EditableFacts
        rows={recordRows(record)}
        empty="Todavía no hay datos."
        editLabel="Cambiar barrio u ocupación"
        actions={(saved) =>
          !record.reviewed && (
            <Button
              disabled={confirm.isPending}
              onClick={() =>
                confirm.mutate(
                  {
                    neighborhood: record.neighborhood,
                    occupation: record.occupation,
                    version: record.version,
                  },
                  { onSuccess: saved }
                )
              }
            >
              {confirm.isPending ? "Guardando…" : "Mis datos están bien"}
            </Button>
          )
        }
        form={(close) => <OwnRecordForm record={record} onClose={close} />}
      />
      <FormResult error={confirm.error} />
    </>
  )
}

function OwnRecordForm({
  record,
  onClose,
}: {
  record: OfficialRecord
  onClose: (saved: boolean) => void
}) {
  const [neighborhood, setNeighborhood] = useState(record.neighborhood ?? "")
  const [occupation, setOccupation] = useState(record.occupation ?? "")
  const save = useUpdateOwnRecord()
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!save.isPending)
      save.mutate(
        { neighborhood, occupation, version: record.version },
        { onSuccess: () => onClose(true) }
      )
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-md space-y-5">
      <LabeledInput
        label="Barrio"
        maxLength={80}
        autoComplete="off"
        help="Solo el barrio, sin la dirección."
        value={neighborhood}
        onChange={(event) => setNeighborhood(event.target.value)}
      />
      <LabeledInput
        label="Ocupación"
        maxLength={80}
        autoComplete="organization-title"
        value={occupation}
        onChange={(event) => setOccupation(event.target.value)}
      />
      <FormResult error={save.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Guardando…" : "Guardar"}
        </Button>
        <Button type="button" variant="outline" onClick={() => onClose(false)}>
          Volver
        </Button>
      </div>
    </form>
  )
}
