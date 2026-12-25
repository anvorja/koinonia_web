import { useState } from "react"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { Button } from "@/components/ui/button"

/** A button that explains what will happen before doing it. */
export function ConfirmAction({
  label,
  message,
  confirmLabel,
  pendingLabel,
  change,
  onConfirm,
}: {
  label: string
  message: string
  confirmLabel: string
  pendingLabel: string
  change: { isPending: boolean; error: Error | null; reset: () => void }
  onConfirm: () => void
}) {
  const [asking, setAsking] = useState(false)
  if (!asking) {
    return (
      <Button variant="outline" onClick={() => setAsking(true)}>
        {label}
      </Button>
    )
  }
  return (
    <div className="basis-full space-y-3">
      <ConfirmPanel
        label={label}
        message={message}
        confirmLabel={confirmLabel}
        pendingLabel={pendingLabel}
        pending={change.isPending}
        onConfirm={onConfirm}
        onCancel={() => {
          setAsking(false)
          change.reset()
        }}
      />
      {change.error && (
        <p role="alert" className="text-destructive">
          {change.error.message}
        </p>
      )}
    </div>
  )
}
