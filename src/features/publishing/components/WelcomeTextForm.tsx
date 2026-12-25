import { useState } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput, LabeledTextarea } from "@/components/ui/labeled"
import type { WelcomeText } from "@/features/publishing/api/welcome"

export function WelcomeTextForm({
  text,
  pending,
  error,
  onSubmit,
  onEdit,
  onCancel,
}: {
  text?: WelcomeText
  pending: boolean
  error: Error | null
  onSubmit: (text: WelcomeText) => void
  onEdit: () => void
  onCancel: () => void
}) {
  const [data, setData] = useState<WelcomeText>({
    title: text?.title ?? "",
    summary: text?.summary ?? "",
    body: text?.body ?? "",
  })
  const field = (name: keyof WelcomeText) => ({
    value: data[name],
    onChange: (change: { target: { value: string } }) => {
      setData({ ...data, [name]: change.target.value })
      onEdit()
    },
  })
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (!pending) onSubmit(data)
      }}
      className="max-w-3xl space-y-5"
    >
      <LabeledInput
        label="Título"
        maxLength={80}
        autoComplete="off"
        {...field("title")}
      />
      <LabeledInput
        label="Resumen"
        maxLength={160}
        autoComplete="off"
        help="Una frase. Es lo que se lee antes de abrir el texto."
        {...field("summary")}
      />
      <LabeledTextarea
        label="Texto"
        rows={14}
        maxLength={6000}
        help="Deja una línea en blanco entre párrafos."
        {...field("body")}
      />
      <FormResult error={error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando…" : "Guardar borrador"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Volver
        </Button>
      </div>
    </form>
  )
}
