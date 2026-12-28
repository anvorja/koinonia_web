import { useId } from "react"
import type { ReactNode } from "react"

/** A yes or no that starts as it is given. */
export function Check({
  label,
  name,
  help,
  checked,
  onChange,
}: {
  label: string
  /** For who listens to the page, when several have the same label. */
  name?: string
  help?: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  const id = useId()
  return (
    <div>
      <label className="flex min-h-12 cursor-pointer items-center gap-3 font-medium desk:min-h-9">
        <input
          type="checkbox"
          checked={checked}
          aria-label={name}
          aria-describedby={help ? id : undefined}
          onChange={(event) => onChange(event.target.checked)}
          className="size-6 shrink-0 accent-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50 desk:size-4.5"
        />
        {label}
      </label>
      {help && (
        <p id={id} className="pl-9 text-muted-foreground desk:pl-7.5">
          {help}
        </p>
      )}
    </div>
  )
}
