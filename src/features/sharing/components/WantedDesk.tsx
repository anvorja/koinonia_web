import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import { saveWanted } from "@/features/sharing/api/store"
import type { Category, Level, Lot, Wanted } from "@/features/sharing/api/store"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"
import { useWanted } from "@/features/sharing/hooks/useStore"
import {
  categories,
  categoryList,
  levelList,
  levels,
  totalOf,
} from "@/features/sharing/storeLabels"

/** The office says what is needed, looking at what there is. */
export function WantedDesk({ lots }: { lots: Lot[] }) {
  const { data, error, refetch } = useWanted()
  return (
    <section className="max-w-3xl space-y-4">
      <div className="max-w-prose space-y-2">
        <h2 className="text-xl font-semibold">Qué se necesita hoy</h2>
        <p className="text-muted-foreground">
          Lo lee cualquier persona, aunque no tenga cuenta. Las cantidades no se
          muestran.
        </p>
      </div>
      {error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : !data ? (
        <p role="status">Cargando…</p>
      ) : (
        <ul className="divide-y panel px-5">
          {categoryList.map((category) => (
            <WantedRow
              key={category}
              category={category}
              total={totalOf(lots, category)}
              wanted={data.find((each) => each.category === category)}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

function WantedRow({
  category,
  total,
  wanted,
}: {
  category: Category
  total: string
  wanted: Wanted | undefined
}) {
  const [draft, setDraft] = useState<{ level: Level | ""; note: string }>({
    level: wanted?.level ?? "",
    note: wanted?.note ?? "",
  })
  const save = useSharingChange(saveWanted)
  const { label } = categories[category]
  const { level, note } = draft
  const changed =
    level !== (wanted?.level ?? "") || note.trim() !== (wanted?.note ?? "")
  const change = (next: Partial<typeof draft>) => {
    setDraft({ ...draft, ...next })
    save.reset()
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (level && !save.isPending) save.mutate({ category, level, note })
  }
  return (
    <li className="py-5">
      <form
        onSubmit={submit}
        noValidate
        aria-label={label}
        className="space-y-4"
      >
        <div>
          <h3 className="font-semibold">{label}</h3>
          <p className="text-muted-foreground tabular-nums">
            {total ? `Hay ${total}` : "No hay nada en la iglesia"}
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-[14rem_1fr]">
          <LabeledSelect
            label="Cuánto se necesita"
            value={level}
            onChange={(event) => change({ level: event.target.value as Level })}
          >
            <option value="" disabled>
              Sin decir
            </option>
            {levelList.map((each) => (
              <option key={each} value={each}>
                {levels[each]}
              </option>
            ))}
          </LabeledSelect>
          <LabeledInput
            label="Nota (opcional)"
            maxLength={160}
            autoComplete="off"
            value={note}
            onChange={(event) => change({ note: event.target.value })}
          />
        </div>
        <FormResult error={save.error} done={save.isSuccess && "Guardado."} />
        {level && changed && (
          <Button type="submit" variant="go" disabled={save.isPending}>
            {save.isPending ? "Guardando…" : "Guardar"}
          </Button>
        )}
      </form>
    </li>
  )
}
