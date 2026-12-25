import { useRef, useState } from "react"
import { CircleCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { PersonalData } from "@/features/people/api/people"
import { Facts } from "@/features/people/components/Facts"
import { PersonalDataForm } from "@/features/people/components/PersonalDataForm"
import { personalRows } from "@/features/people/labels"

/** What the person wrote. Saving closes the form, so it is clear that it was kept. */
export function WrittenData({ saved }: { saved: PersonalData | null }) {
  const rows = personalRows(saved)
  const [editing, setEditing] = useState(rows.length === 0)
  const [justSaved, setJustSaved] = useState(false)
  const top = useRef<HTMLDivElement>(null)
  const close = (done: boolean) => {
    // The button that had the focus goes away, and the page gets shorter.
    top.current?.focus()
    setJustSaved(done)
    setEditing(false)
  }
  return (
    <div
      ref={top}
      tabIndex={-1}
      className="scroll-mt-20 space-y-5 outline-none"
    >
      <p
        role="status"
        className="flex items-center gap-2 font-medium text-primary empty:hidden"
      >
        {justSaved && (
          <>
            <CircleCheck aria-hidden className="size-6" />
            Datos guardados
          </>
        )}
      </p>
      {editing ? (
        <PersonalDataForm
          saved={saved}
          onSaved={() => close(true)}
          onCancel={rows.length > 0 ? () => close(false) : undefined}
        />
      ) : (
        <>
          {rows.length > 0 ? (
            <Facts rows={rows} />
          ) : (
            <p>No has escrito ningún dato.</p>
          )}
          <Button
            variant="outline"
            onClick={() => {
              setJustSaved(false)
              setEditing(true)
            }}
          >
            Editar mis datos
          </Button>
        </>
      )}
    </div>
  )
}
