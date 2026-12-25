import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"

/** Every decision leaves a reason. */
export function SupportForm({
  label,
  help,
  sendLabel,
  pending,
  error,
  onEdit,
  onSend,
  onCancel,
}: {
  label: string
  help: string
  sendLabel: string
  pending: boolean
  error: Error | null
  onEdit: () => void
  onSend: (text: string) => void
  onCancel: () => void
}) {
  const [text, setText] = useState("")
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!pending) onSend(text)
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
      <LabeledTextarea
        label={label}
        help={help}
        rows={3}
        maxLength={300}
        autoFocus
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          onEdit()
        }}
      />
      <FormResult error={error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando…" : sendLabel}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Volver
        </Button>
      </div>
    </form>
  )
}
