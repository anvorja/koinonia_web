import { Autocomplete } from "@base-ui/react/autocomplete"
import { Search } from "lucide-react"
import { useCallback, useState } from "react"
import { useNavigate } from "react-router"
import { useSideItems } from "@/app/useMainItems"
import { Modal } from "@/components/Modal"
import { fieldClass } from "@/components/ui/field"
import { useOffice } from "@/features/office/hooks/useOffice"
import { useShortcut } from "@/hooks/useShortcut"
import { plain } from "@/lib/text"

/** To reach any section by writing its name. */
export function SectionSearch({ narrow = false }: { narrow?: boolean }) {
  const [open, setOpen] = useState(false)
  useShortcut(useCallback(() => setOpen(true), []))
  return (
    <>
      <button
        type="button"
        title={narrow ? "Buscar una sección" : undefined}
        onClick={() => setOpen(true)}
        className={`flex min-h-11 w-full items-center gap-2 rounded-control border bg-card px-2.5 text-left text-muted-foreground outline-none hover:border-input hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 desk:min-h-8.5 ${narrow ? "justify-center" : ""}`}
      >
        <Search aria-hidden className="size-4 shrink-0" />
        <span className={narrow ? "sr-only" : "flex-1"}>
          Buscar una sección
        </span>
        {!narrow && (
          <kbd aria-hidden className="font-sans text-xs">
            Ctrl K
          </kbd>
        )}
      </button>
      {open && <Results onClose={() => setOpen(false)} />}
    </>
  )
}

/** «fi» finds «Fichas» and not «Verificaciones», with or without accents. */
const startsAWord = (
  { label, hint }: { label: string; hint: string },
  query: string
) => plain(` ${label} ${hint}`).includes(plain(` ${query.trim()}`))

function Results({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const { daily, groups } = useSideItems()
  const places = [
    ...[...daily, ...groups.flatMap(({ sections }) => sections)].map(
      ({ to, label, hint }) => ({ to, label, hint })
    ),
    ...useOffice().sections,
    { to: "/perfil", label: "Perfil", hint: "" },
    { to: "/perfil/manual", label: "Manual de usuario", hint: "" },
  ]
  return (
    <Modal title="Ir a una sección" onClose={onClose}>
      <Autocomplete.Root
        open
        inline
        autoHighlight="always"
        items={places}
        filter={startsAWord}
        itemToStringValue={({ label, hint }) => `${label} ${hint}`}
      >
        <Autocomplete.Input
          autoFocus
          aria-label="Nombre de la sección"
          className={fieldClass}
        />
        <Autocomplete.Empty className="pt-4 text-muted-foreground empty:hidden">
          No hay una sección con ese nombre.
        </Autocomplete.Empty>
        <Autocomplete.List className="-mx-2 mt-3 max-h-80 overflow-y-auto">
          {(place: (typeof places)[number]) => (
            <Autocomplete.Item
              key={place.to}
              value={place}
              onClick={() => {
                onClose()
                void navigate(place.to)
              }}
              className="flex min-h-11 cursor-default items-center justify-between gap-4 rounded-control px-3 outline-none select-none data-highlighted:bg-muted desk:min-h-9"
            >
              <span className="font-medium">{place.label}</span>
              <span className="truncate text-sm text-muted-foreground">
                {place.hint}
              </span>
            </Autocomplete.Item>
          )}
        </Autocomplete.List>
      </Autocomplete.Root>
    </Modal>
  )
}
