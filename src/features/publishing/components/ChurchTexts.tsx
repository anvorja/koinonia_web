import { useState } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import { writeChurchText } from "@/features/publishing/api/church"
import type { ChurchText } from "@/features/publishing/api/church"
import { useChurchChange } from "@/features/publishing/hooks/usePublishing"

const help: Record<ChurchText["topic"], string> = {
  MISSION: "Para qué existe la iglesia.",
  VISION: "Cómo quiere ser la iglesia.",
  HISTORY: "Escribe años, no edades: «desde 1948» sigue siendo cierto siempre.",
  MINISTRIES: "Escribe un ministerio en cada línea.",
  LIVE: "Di si se transmite, a qué hora y dónde verlo.",
}

export function ChurchTexts({ texts }: { texts: ChurchText[] }) {
  return (
    <ul className="divide-y panel px-5">
      {texts.map((text) => (
        <li key={text.topic} className="py-5">
          <Text text={text} />
        </li>
      ))}
    </ul>
  )
}

function Text({ text: { topic, title, text, version } }: { text: ChurchText }) {
  const write = useChurchChange(writeChurchText)
  const [draft, setDraft] = useState<string | null>(null)
  if (draft === null)
    return (
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="max-w-prose break-words whitespace-pre-line">
          {text || (
            <span className="text-muted-foreground">
              Sin escribir. No se muestra.
            </span>
          )}
        </p>
        <FormResult error={null} done={write.isSuccess && "Publicado."} />
        <Button
          variant="outline"
          aria-label={`Cambiar ${title}`}
          onClick={() => {
            write.reset()
            setDraft(text)
          }}
        >
          Cambiar
        </Button>
      </div>
    )
  return (
    <form
      noValidate
      className="max-w-3xl space-y-5"
      onSubmit={(event) => {
        event.preventDefault()
        if (write.isPending) return
        write.mutate(
          { topic, text: draft, version },
          { onSuccess: () => setDraft(null) }
        )
      }}
    >
      <LabeledTextarea
        label={title}
        rows={topic === "MISSION" || topic === "VISION" ? 3 : 10}
        maxLength={3000}
        help={`${help[topic]} Si lo dejas vacío, no se muestra.`}
        value={draft}
        onChange={({ target: { value } }) => {
          setDraft(value)
          write.reset()
        }}
      />
      <FormResult error={write.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={write.isPending}>
          {write.isPending ? "Guardando…" : "Guardar y publicar"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setDraft(null)}>
          Volver
        </Button>
      </div>
    </form>
  )
}
