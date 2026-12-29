import { Button } from "@/components/ui/button"

export function FormActions({
  label,
  disabled,
  onClose,
}: {
  label: string
  disabled: boolean
  onClose?: () => void
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <Button type="submit" variant="go" disabled={disabled}>
        {label}
      </Button>
      {onClose && (
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      )}
    </div>
  )
}
