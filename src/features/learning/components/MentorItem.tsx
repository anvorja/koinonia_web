import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { TakeDown } from "@/components/TakeDown"
import { Button } from "@/components/ui/button"
import { LabeledSelect } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { askMentor, takeDownLearning } from "@/features/learning/api/learning"
import type { Mentor, Ward } from "@/features/learning/api/learning"
import { ReportLink } from "@/features/learning/components/ReportLink"
import { TermsFields } from "@/features/learning/components/TermsFields"
import { useLearningChange } from "@/features/learning/hooks/useLearning"
import { listAreas } from "@/features/learning/labels"

export function MentorItem({
  mentor,
  minors,
  mayAsk = true,
}: {
  mentor: Mentor
  minors: Ward[]
  /** False for who only looks. */
  mayAsk?: boolean
}) {
  const [asking, setAsking] = useState(false)
  const remove = useLearningChange(takeDownLearning)
  const { name, free } = mentor
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">{name}</h3>
        <p className="font-medium">{listAreas(mentor.areas)}</p>
        <p className="max-w-prose break-words whitespace-pre-line">
          {mentor.about}
        </p>
        <p className="text-muted-foreground">
          {free === 0
            ? "Ahora no puede acompañar a nadie más."
            : free === 1
              ? "Puede acompañar a 1 persona más."
              : `Puede acompañar a ${free} personas más.`}
          {mentor.minors && " También acompaña a menores, con su adulto."}
        </p>
      </div>
      {asking ? (
        <AskForm
          mentor={mentor}
          minors={mentor.minors ? minors : []}
          onClose={() => setAsking(false)}
        />
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          {mayAsk && free > 0 && (
            <Button
              aria-label={`Pedir mentoría a ${name}`}
              onClick={() => setAsking(true)}
            >
              Pedir mentoría
            </Button>
          )}
          <ReportLink id={mentor.id} name={name} />
        </div>
      )}
      <TakeDown
        name={name}
        help={`Lo lee ${name}. Las mentorías que ya empezaron siguen.`}
        change={remove}
        onSend={(reason) =>
          remove.mutate({ kind: "mentors", id: mentor.id, reason })
        }
      />
    </li>
  )
}

function AskForm({
  mentor,
  minors,
  onClose,
}: {
  mentor: Mentor
  minors: Ward[]
  onClose: () => void
}) {
  const [minorId, setMinorId] = useState("")
  const [terms, setTerms] = useState({
    topic: "",
    weeks: "4",
    sharesPhone: false,
  })
  const ask = useLearningChange(askMentor)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (ask.isPending) return
    ask.mutate(
      {
        mentorId: mentor.id,
        minorId: minorId || null,
        ...terms,
        weeks: Number(terms.weeks),
      },
      { onSuccess: onClose }
    )
  }
  return (
    <form
      onSubmit={submit}
      onChange={() => ask.reset()}
      noValidate
      aria-label={`Pedir mentoría a ${mentor.name}`}
      className="max-w-xl space-y-5"
    >
      {minors.length > 0 && (
        <LabeledSelect
          label="Para quién"
          help="Si es para un menor, el mentor habla solo contigo."
          value={minorId}
          onChange={(event) => setMinorId(event.target.value)}
        >
          <option value="">Para mí</option>
          {minors.map((minor) => (
            <option key={minor.id} value={minor.id}>
              {minor.name}
            </option>
          ))}
        </LabeledSelect>
      )}
      <TermsFields value={terms} onChange={setTerms} />
      <FormResult error={ask.error} />
      <FormActions
        label={ask.isPending ? "Enviando…" : "Enviar"}
        disabled={ask.isPending || !terms.topic.trim() || !terms.weeks}
        onClose={onClose}
      />
    </form>
  )
}
