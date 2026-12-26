import { useState } from "react"
import type { FormEvent, ReactNode } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"

/** A button that opens a short text, because what it does needs an explanation. */
export function TextAction({
  label,
  field,
  help,
  send,
  change,
  onSend,
  children,
}: {
  label: string
  field: string
  help: string
  send: string
  change: { isPending: boolean; error: Error | null; reset: () => void }
  onSend: (text: string, done: () => void) => void
  /** Other fields, before the text. */
  children?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState("")
  const close = () => {
    setOpen(false)
    setText("")
    change.reset()
  }
  if (!open) {
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        {label}
      </Button>
    )
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!change.isPending) onSend(text, close)
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={label}
      className="max-w-xl space-y-4"
    >
      {children}
      <LabeledTextarea
        label={field}
        autoFocus={!children}
        maxLength={1000}
        value={text}
        help={help}
        onChange={(event) => {
          setText(event.target.value)
          change.reset()
        }}
      />
      <FormResult error={change.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={change.isPending}>
          {change.isPending ? "Guardando…" : send}
        </Button>
        <Button type="button" variant="outline" onClick={close}>
          Volver
        </Button>
      </div>
    </form>
  )
}
