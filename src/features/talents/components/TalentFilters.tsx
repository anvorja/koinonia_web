import { ChevronDown } from "lucide-react"
import { useState } from "react"
import type { FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import { kindLabels, talentCategoryLabels } from "@/features/talents/labels"
import { useIsDesktop } from "@/hooks/useIsDesktop"

const names = ["text", "category", "kind", "terms", "neighborhood"] as const

/** It searches when asked to, and not with each letter: every search counts. */
export function TalentFilters({
  current,
  onSearch,
}: {
  current: URLSearchParams
  onSearch: (filters: Record<string, string>) => void
}) {
  const desktop = useIsDesktop()
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(names.map((name) => [name, current.get(name) ?? ""]))
  )
  const field = (name: (typeof names)[number]) => ({
    value: values[name],
    onChange: (event: { target: { value: string } }) =>
      setValues({ ...values, [name]: event.target.value }),
  })
  const search = (from: Record<string, string>) =>
    onSearch(
      Object.fromEntries(Object.entries(from).filter(([, value]) => value))
    )
  const submit = (event: FormEvent) => {
    event.preventDefault()
    search(values)
  }
  const clear = () => {
    setValues(Object.fromEntries(names.map((name) => [name, ""])))
    search({})
  }
  const filtered = names.slice(1).some((name) => current.get(name))
  const more = (
    <>
      <LabeledSelect label="Área" {...field("category")}>
        <option value="">Todas</option>
        {Object.entries(talentCategoryLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </LabeledSelect>
      <LabeledSelect label="Qué es" {...field("kind")}>
        <option value="">Cualquiera</option>
        {Object.entries(kindLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </LabeledSelect>
      <LabeledSelect label="Cómo lo ofrece" {...field("terms")}>
        <option value="">Cualquiera</option>
        <option value="VOLUNTEER">Como voluntario</option>
        <option value="PAID">Con pago</option>
      </LabeledSelect>
      <LabeledInput
        label="Barrio"
        maxLength={80}
        autoComplete="off"
        {...field("neighborhood")}
      />
    </>
  )
  return (
    <form
      role="search"
      onSubmit={submit}
      className="grid gap-4 rounded-2xl bg-card p-5 sm:grid-cols-2 xl:grid-cols-3"
    >
      <LabeledInput
        label="¿Qué necesitas?"
        type="search"
        enterKeyHint="search"
        maxLength={80}
        {...field("text")}
      />
      {desktop ? (
        more
      ) : (
        <details open={filtered} className="group sm:col-span-2">
          <summary className="flex min-h-12 cursor-pointer items-center gap-2 rounded-lg font-medium outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50">
            Más filtros
            <ChevronDown
              aria-hidden
              className="size-5 transition-transform group-open:rotate-180 motion-reduce:transition-none"
            />
          </summary>
          <div className="grid gap-4 pt-2 sm:grid-cols-2">{more}</div>
        </details>
      )}
      <div className="flex flex-wrap items-end gap-3">
        <Button type="submit">Buscar</Button>
        {(filtered || current.get("text")) && (
          <Button type="button" variant="outline" onClick={clear}>
            Quitar filtros
          </Button>
        )}
      </div>
    </form>
  )
}
