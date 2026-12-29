import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { LabeledTextarea } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"

/** One text that someone else will read. */
export function ReasonForm({
  label,
  help,
  action,
  maxLength = 500,
  change,
  onSend,
  onClose,
}: {
  label: string
  help: string
  action: string
  maxLength?: number
  change: { isPending: boolean; error: Error | null; reset: () => void }
  onSend: (text: string) => void
  onClose: () => void
}) {
  const [text, setText] = useState("")
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!change.isPending) onSend(text)
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
      <LabeledTextarea
        label={label}
        help={help}
        rows={3}
        maxLength={maxLength}
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          change.reset()
        }}
      />
      <FormResult error={change.error} />
      <FormActions
        label={change.isPending ? "Enviando…" : action}
        disabled={change.isPending || !text.trim()}
        onClose={onClose}
      />
    </form>
  )
}
