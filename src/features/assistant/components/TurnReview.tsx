import { cn } from "cn"
import { Check, X } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { useId, useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { fieldClass } from "@/components/ui/field"
import { reviewTurn } from "@/features/assistant/api/assistant"
import type { Review, TrialTurn } from "@/features/assistant/api/assistant"
import { useAssistantChange } from "@/features/assistant/hooks/useAssistant"
import { count, dollars } from "@/features/assistant/numbers"
import { endingOf, usedCompany } from "@/features/assistant/trials"
import { formatTime } from "@/lib/dates"

const NOTE_MAX = 1000

/** A question of a trial, to say whether its answer is good. */
export function TurnReview({ turn }: { turn: TrialTurn }) {
  const [writing, setWriting] = useState(false)
  const save = useAssistantChange(reviewTurn)
  // The same mark again takes it away. The correction is not lost on the way.
  const mark = (review: Review) =>
    save.mutate({
      id: turn.id,
      review: turn.review === review ? "PENDING" : review,
      note: turn.note,
    })
  return (
    <li className="space-y-3 py-5">
      <p className="text-sm text-muted-foreground">
        {formatTime(turn.askedAt)} {endingOf(turn)}
        {usedCompany(turn) &&
          `: ${count.format(Math.round(turn.companyMillis / 100) / 10)} s, ${dollars.format(turn.cost)}`}
      </p>
      <p className="font-medium break-words">{turn.question}</p>
      <p className="break-words whitespace-pre-line">{turn.answer}</p>
      {turn.source && (
        <p className="text-sm text-muted-foreground">Según {turn.source}</p>
      )}
      {turn.note && !writing && (
        <p className="break-words whitespace-pre-line">
          <span className="font-medium">Debía responder: </span>
          {turn.note}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Mark
          label="Correcta"
          Icon={Check}
          on={turn.review === "GOOD"}
          tone="text-link"
          disabled={save.isPending}
          onClick={() => mark("GOOD")}
        />
        <Mark
          label="Por corregir"
          Icon={X}
          on={turn.review === "WRONG"}
          tone="text-destructive"
          disabled={save.isPending}
          onClick={() => mark("WRONG")}
        />
        {turn.review === "WRONG" && !writing && (
          <Button variant="outline" onClick={() => setWriting(true)}>
            {turn.note ? "Editar la corrección" : "Escribir la corrección"}
          </Button>
        )}
      </div>
      {turn.review === "WRONG" && writing && (
        <Correct turn={turn} onDone={() => setWriting(false)} />
      )}
      <FormResult error={save.error} />
    </li>
  )
}

function Mark({
  label,
  Icon,
  on,
  tone,
  disabled,
  onClick,
}: {
  label: string
  Icon: LucideIcon
  on: boolean
  tone: string
  disabled: boolean
  onClick: () => void
}) {
  return (
    <Button
      variant="outline"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={cn(on && "border-current font-semibold", on && tone)}
    >
      <Icon aria-hidden strokeWidth={on ? 3 : 2} />
      {label}
    </Button>
  )
}

function Correct({ turn, onDone }: { turn: TrialTurn; onDone: () => void }) {
  const id = useId()
  const [note, setNote] = useState(turn.note ?? "")
  const save = useAssistantChange(reviewTurn)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!save.isPending)
      save.mutate(
        { id: turn.id, review: "WRONG", note: note.trim() || null },
        { onSuccess: onDone }
      )
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <label htmlFor={`${id}-note`} className="block font-medium">
        ¿Qué debía responder?
      </label>
      <textarea
        id={`${id}-note`}
        autoFocus
        rows={3}
        maxLength={NOTE_MAX}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        className={fieldClass}
      />
      <FormResult error={save.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Guardando…" : "Guardar corrección"}
        </Button>
        <Button type="button" variant="outline" onClick={onDone}>
          Volver
        </Button>
      </div>
    </form>
  )
}
