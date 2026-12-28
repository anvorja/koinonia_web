import { AlertDialog } from "@base-ui/react/alert-dialog"
import { DialogFrame } from "@/components/DialogFrame"
import { Button } from "@/components/ui/button"

/** Explains what will happen and asks before doing it. It is mounted only while it asks. */
export function ConfirmPanel({
  label,
  message,
  confirmLabel,
  pendingLabel,
  pending,
  error,
  danger = false,
  onConfirm,
  onCancel,
}: {
  label: string
  message: string
  confirmLabel: string
  pendingLabel: string
  pending: boolean
  error?: Error | null
  /** It takes something away. */
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <AlertDialog.Root
      open
      onOpenChange={(open) => !open && !pending && onCancel()}
    >
      <DialogFrame parts={AlertDialog} title={label}>
        <AlertDialog.Description className="max-w-prose text-muted-foreground">
          {message}
        </AlertDialog.Description>
        {error && (
          <p role="alert" className="mt-3 text-destructive">
            {error.message}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            variant={danger ? "danger" : "default"}
            disabled={pending}
            onClick={onConfirm}
          >
            {pending ? pendingLabel : confirmLabel}
          </Button>
          <Button variant="outline" disabled={pending} onClick={onCancel}>
            Volver
          </Button>
        </div>
      </DialogFrame>
    </AlertDialog.Root>
  )
}
