import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import type { useAsking } from "@/features/assistant/hooks/useAssistant"

const MIN = 2
const MAX = 500
const examples = [
  "¿A qué hora es el culto?",
  "¿Cómo verifico mi cuenta?",
  "¿Quién puede ver mis datos?",
]

export function AskForm({
  asking,
  first,
}: {
  asking: ReturnType<typeof useAsking>["asking"]
  /** Nothing was asked yet, so some ideas help. */
  first: boolean
}) {
  const [text, setText] = useState("")
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (asking.isPending || text.trim().length < MIN) return
    asking.mutate(text.trim(), { onSuccess: () => setText("") })
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-2xl space-y-4">
      <LabeledTextarea
        label="Tu pregunta"
        help="No escribas nombres, direcciones ni asuntos privados. Para seguir con lo mismo, escribe «Dame el paso a paso»."
        rows={3}
        maxLength={MAX}
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          asking.reset()
        }}
      />
      {first && (
        <div className="flex flex-wrap gap-2">
          {examples.map((each) => (
            <Button
              key={each}
              type="button"
              variant="secondary"
              className="h-auto min-h-12 max-w-full py-2 text-left whitespace-normal desk:min-h-9 desk:py-1.5"
              onClick={() => setText(each)}
            >
              {each}
            </Button>
          ))}
        </div>
      )}
      <FormResult error={asking.error} />
      <Button
        type="submit"
        disabled={asking.isPending || text.trim().length < MIN}
      >
        {asking.isPending ? "Buscando la respuesta…" : "Preguntar"}
      </Button>
    </form>
  )
}
