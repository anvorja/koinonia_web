import { useState } from "react"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { Button } from "@/components/ui/button"

/** A button that explains what will happen before doing it. */
export function ConfirmAction({
  label,
  message,
  confirmLabel,
  pendingLabel,
  danger = true,
  change,
  onConfirm,
}: {
  label: string
  message: string
  confirmLabel: string
  pendingLabel: string
  /** Most of them take something away. */
  danger?: boolean
  change: {
    isPending: boolean
    isSuccess: boolean
    error: Error | null
    reset: () => void
  }
  onConfirm: () => void
}) {
  const [asking, setAsking] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  if (asking && confirmed && change.isSuccess) {
    // It was done, and this button may stay on the page.
    setAsking(false)
    setConfirmed(false)
  }
  return (
    <>
      <Button
        variant="outline"
        onClick={() => {
          // The same change may have been used before by another button.
          change.reset()
          setAsking(true)
        }}
      >
        {label}
      </Button>
      {asking && (
        <ConfirmPanel
          label={label}
          message={message}
          confirmLabel={confirmLabel}
          pendingLabel={pendingLabel}
          pending={change.isPending}
          error={change.error}
          danger={danger}
          onConfirm={() => {
            setConfirmed(true)
            onConfirm()
          }}
          onCancel={() => {
            setAsking(false)
            setConfirmed(false)
            change.reset()
          }}
        />
      )}
    </>
  )
}
