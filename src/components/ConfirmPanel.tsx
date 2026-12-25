import { Button } from "@/components/ui/button"

/** Explains what will happen and asks before doing it, in the same place. */
export function ConfirmPanel({
  label,
  message,
  confirmLabel,
  pendingLabel,
  pending,
  onConfirm,
  onCancel,
}: {
  label: string
  message: string
  confirmLabel: string
  pendingLabel: string
  pending: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <div role="group" aria-label={label} className="space-y-3">
      <p className="max-w-prose">{message}</p>
      <div className="flex flex-wrap gap-3">
        <Button autoFocus disabled={pending} onClick={onConfirm}>
          {pending ? pendingLabel : confirmLabel}
        </Button>
        <Button variant="outline" onClick={onCancel}>
          Volver
        </Button>
      </div>
    </div>
  )
}
