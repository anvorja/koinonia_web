import { useId } from "react"
import { fieldClass } from "@/components/ui/field"
import { ApiError } from "@/lib/api"

export function ScopeNameField({
  value,
  error,
  autoFocus,
  onChange,
}: {
  value: string
  error: Error | null
  autoFocus?: boolean
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block font-medium">
        Nombre
      </label>
      <input
        id={id}
        value={value}
        maxLength={80}
        autoFocus={autoFocus}
        autoComplete="off"
        enterKeyHint="done"
        aria-invalid={error !== null}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={fieldClass}
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="text-destructive">
          {(error instanceof ApiError && error.details.name) || error.message}
        </p>
      )}
    </div>
  )
}
