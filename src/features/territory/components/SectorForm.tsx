import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import type { Area, Sector } from "@/features/territory/api/territory"
import { useDrawSector } from "@/features/territory/hooks/useTerritory"
import { countOf } from "@/features/territory/labels"

const plain = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

export function SectorForm({
  sector,
  areas,
  onClose,
}: {
  sector: Sector
  areas: Area[]
  onClose: () => void
}) {
  const [chosen, setChosen] = useState(() => new Set(sector.areas))
  const [text, setText] = useState("")
  const save = useDrawSector()
  const wanted = plain(text.trim())
  const comuna = /^(?:comuna )?(\d{1,2})$/.exec(wanted)?.[1]
  const found = areas.filter((area) =>
    comuna
      ? Number(area.comuna) === Number(comuna)
      : wanted
        ? plain(area.name).includes(wanted)
        : chosen.has(area.code)
  )
  const change = (codes: string[], on: boolean) => {
    const next = new Set(chosen)
    codes.forEach((code) => (on ? next.add(code) : next.delete(code)))
    setChosen(next)
    save.reset()
  }
  const allFound = found.every(({ code }) => chosen.has(code))
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (save.isPending) return
    save.mutate({ id: sector.id, areas: [...chosen] }, { onSuccess: onClose })
  }
  return (
    <form
      onSubmit={submit}
      aria-label={`Barrios de ${sector.name}`}
      className="space-y-5"
    >
      <LabeledInput
        label="Buscar un barrio o una comuna"
        type="search"
        autoFocus
        value={text}
        placeholder="San Antonio, o comuna 3"
        help="Sin buscar nada ves los que ya elegiste."
        onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
        onChange={(event) => setText(event.target.value)}
      />
      {found.length > 0 ? (
        <ul
          aria-label={wanted ? "Barrios encontrados" : "Barrios elegidos"}
          className="grid max-h-80 gap-x-6 overflow-y-auto sm:grid-cols-2"
        >
          {found.map(({ code, name }) => (
            <li key={code}>
              <label className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  className="size-5 shrink-0 accent-primary"
                  checked={chosen.has(code)}
                  onChange={(event) => change([code], event.target.checked)}
                />
                {name}
              </label>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">
          {wanted
            ? "Ningún barrio se llama así."
            : "Todavía no has elegido ninguno."}
        </p>
      )}
      {wanted && found.length > 1 && (
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            change(
              found.map(({ code }) => code),
              !allFound
            )
          }
        >
          {allFound ? "Quitar todos estos" : "Elegir todos estos"}
        </Button>
      )}
      <p role="status" className="font-medium">
        {countOf(chosen.size, "barrio")} en este sector
      </p>
      <FormResult error={save.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Guardando…" : "Guardar"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
