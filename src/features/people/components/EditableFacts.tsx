import { useEffect, useRef, useState } from "react"
import type { ReactNode } from "react"
import { CircleCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Facts } from "@/features/people/components/Facts"

/** Data and their form, never both. Saving closes the form, so it is clear that it was kept. */
export function EditableFacts({
  rows,
  empty,
  editLabel,
  startEditing = false,
  actions,
  form,
}: {
  rows: [string, string][]
  empty: string
  editLabel: string
  startEditing?: boolean
  actions?: (saved: () => void) => ReactNode
  form: (close: (saved: boolean) => void) => ReactNode
}) {
  const [editing, setEditing] = useState(startEditing)
  const [justSaved, setJustSaved] = useState(false)
  const [changes, setChanges] = useState(0)
  const top = useRef<HTMLDivElement>(null)
  // The button that had the focus goes away and the height changes: without this,
  // the form or the result could stay out of the screen.
  useEffect(() => {
    if (changes === 0) return
    top.current?.focus({ preventScroll: true })
    top.current?.scrollIntoView({ block: "start" })
  }, [changes])
  const close = (saved: boolean) => {
    setChanges((times) => times + 1)
    setJustSaved(saved)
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
        form(close)
      ) : (
        <>
          {rows.length > 0 ? <Facts rows={rows} /> : <p>{empty}</p>}
          <div className="flex flex-wrap gap-3">
            {actions?.(() => close(true))}
            <Button
              variant="outline"
              onClick={() => {
                setChanges((times) => times + 1)
                setJustSaved(false)
                setEditing(true)
              }}
            >
              {editLabel}
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
