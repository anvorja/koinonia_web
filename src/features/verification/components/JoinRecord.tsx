import { useState } from "react"
import type { FormEvent } from "react"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import { Facts } from "@/features/people/components/Facts"
import { membershipLabels, recordRows } from "@/features/people/labels"
import { useRecords } from "@/features/records/hooks/useRecords"
import type { SimilarRecord } from "@/features/verification/api/declarations"

export type Chosen = { id: string; name: string }

/** Finds the record of someone the church already had. */
export function JoinRecord({
  similar,
  onChoose,
}: {
  similar: SimilarRecord[]
  onChoose: (chosen: Chosen) => void
}) {
  return (
    <div className="space-y-6">
      {similar.length > 0 ? (
        <ul className="space-y-4">
          {similar.map(({ id, record, taken }) => (
            <li key={id} className="space-y-4 rounded-2xl bg-card p-6">
              <Facts rows={recordRows(record)} />
              {taken ? (
                <p className="font-medium">
                  Esta ficha ya está unida a otra cuenta.
                </p>
              ) : (
                <Button
                  variant="outline"
                  aria-label={`Es esta persona: ${record.legalName}`}
                  onClick={() => onChoose({ id, name: record.legalName })}
                >
                  Es esta persona
                </Button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl bg-card px-5 py-6 text-muted-foreground">
          Ninguna ficha se parece a lo que declaró.
        </p>
      )}
      <OtherRecord onChoose={onChoose} />
    </div>
  )
}

/** The name in the record may be written in a very different way. */
function OtherRecord({ onChoose }: { onChoose: (chosen: Chosen) => void }) {
  const [text, setText] = useState("")
  const [name, setName] = useState("")
  const search = (event: FormEvent) => {
    event.preventDefault()
    setName(text.trim())
  }
  return (
    <div className="space-y-4">
      <form
        role="search"
        onSubmit={search}
        className="flex max-w-xl flex-wrap items-end gap-3"
      >
        <div className="min-w-0 flex-1 basis-60">
          <LabeledInput
            label="Buscar otra ficha por nombre"
            type="search"
            autoComplete="off"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </div>
        <Button type="submit" variant="outline">
          Buscar
        </Button>
      </form>
      {name && <Results name={name} onChoose={onChoose} />}
    </div>
  )
}

function Results({
  name,
  onChoose,
}: {
  name: string
  onChoose: (chosen: Chosen) => void
}) {
  const records = useRecords(name, 0)
  return (
    <QueryState
      query={{
        ...records,
        data: records.data?.items.filter(({ hasAccount }) => !hasAccount),
      }}
      empty="No hay fichas sin cuenta con ese nombre."
    >
      {(items) => (
        <ul className="divide-y rounded-2xl bg-card px-5">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4"
            >
              <p className="min-w-0">
                <span className="font-semibold break-words">
                  {item.legalName}
                </span>
                <span className="text-muted-foreground">
                  , {membershipLabels[item.membership].toLowerCase()}
                </span>
              </p>
              <Button
                variant="outline"
                aria-label={`Es esta persona: ${item.legalName}`}
                onClick={() => onChoose({ id: item.id, name: item.legalName })}
              >
                Es esta persona
              </Button>
            </li>
          ))}
        </ul>
      )}
    </QueryState>
  )
}
