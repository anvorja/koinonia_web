import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button, buttonVariants } from "@/components/ui/button"
import { FormActions } from "@/features/care/components/FormActions"
import {
  answerMentoring,
  closeMentoring,
} from "@/features/learning/api/learning"
import type { Mentoring } from "@/features/learning/api/learning"
import { ReportLink } from "@/features/learning/components/ReportLink"
import {
  PhoneCheck,
  TermsFields,
} from "@/features/learning/components/TermsFields"
import { useLearningChange } from "@/features/learning/hooks/useLearning"
import { countWeeks } from "@/features/learning/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { formatDate } from "@/lib/dates"

export function MentoringItem({ mentoring }: { mentoring: Mentoring }) {
  const { id, guiding, other, otherId, status, version } = mentoring
  const close = useLearningChange(closeMentoring)
  const active = status === "ACTIVE"
  const open = active || status === "ASKED" || status === "PROPOSED"
  const answers = guiding ? status === "ASKED" : status === "PROPOSED"
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">
          {guiding ? `Acompañas a ${other}` : `Te acompaña ${other}`}
        </h3>
        {mentoring.minor && (
          <p className="font-medium">
            Es para {mentoring.minorName ?? "un menor de edad"}.{" "}
            {guiding && `Habla solo con ${other}, nunca con el menor.`}
          </p>
        )}
        <p className="max-w-prose break-words">{mentoring.topic}</p>
        <p className="text-muted-foreground">{countWeeks(mentoring.weeks)}</p>
        <p className="font-medium">{sayStatus(mentoring)}</p>
        {mentoring.paused && (
          <p>
            Está en pausa. No se reúnan hasta que la iglesia les diga que pueden
            seguir.
          </p>
        )}
      </div>
      {mentoring.phone && (
        <a
          href={`tel:${mentoring.phone}`}
          className={buttonVariants({ variant: "secondary" })}
        >
          Llamar a {other}: {mentoring.phone}
        </a>
      )}
      {answers && <Answer mentoring={mentoring} />}
      <div className="flex flex-wrap items-center gap-3">
        {open && (
          <ConfirmAction
            label={
              active
                ? "Terminar la mentoría"
                : answers
                  ? "No aceptar"
                  : "Retirar"
            }
            message={
              active
                ? `Dejan de ver los teléfonos y le avisamos a ${other}. No tienes que explicar por qué.`
                : `Le avisamos a ${other}. No tienes que explicar por qué.`
            }
            confirmLabel={active ? "Sí, terminarla" : "Sí"}
            pendingLabel="Guardando…"
            change={close}
            onConfirm={() => close.mutate({ id, version })}
          />
        )}
        <ReportLink id={otherId} name={other} />
      </div>
    </li>
  )
}

function sayStatus({ status, guiding, other, endsOn }: Mentoring) {
  if (status === "ACTIVE" && endsOn) return `Hasta el ${formatDate(endsOn)}`
  if (status === "ASKED")
    return guiding ? "Espera tu respuesta" : `Falta que ${other} responda`
  if (status === "PROPOSED")
    return guiding
      ? `Falta que ${other} acepte lo que propusiste`
      : "Te propone este tema y este tiempo"
  return status === "ENDED" ? "Terminó" : "No se aceptó"
}

function Answer({ mentoring }: { mentoring: Mentoring }) {
  const { id, topic, weeks, version, guiding } = mentoring
  const [changing, setChanging] = useState(false)
  const [terms, setTerms] = useState({
    topic,
    weeks: String(weeks),
    sharesPhone: false,
  })
  const answer = useLearningChange(answerMentoring)
  const send = (agreed: { topic: string; weeks: number }) => {
    if (!answer.isPending)
      answer.mutate({ id, version, sharesPhone: terms.sharesPhone, ...agreed })
  }
  if (changing) {
    return (
      <form
        onSubmit={(event: FormEvent) => {
          event.preventDefault()
          send({ topic: terms.topic, weeks: Number(terms.weeks) })
        }}
        onChange={() => answer.reset()}
        noValidate
        aria-label="Proponer otro tema u otro tiempo"
        className="max-w-xl space-y-5"
      >
        <TermsFields value={terms} onChange={setTerms} />
        <FormResult error={answer.error} />
        <FormActions
          label={answer.isPending ? "Enviando…" : "Proponerlo"}
          disabled={answer.isPending || !terms.topic.trim() || !terms.weeks}
          onClose={() => setChanging(false)}
        />
      </form>
    )
  }
  return (
    <div className="space-y-4">
      <PhoneCheck
        checked={terms.sharesPhone}
        onChange={(sharesPhone) => setTerms({ ...terms, sharesPhone })}
      />
      <FormResult error={answer.error} />
      <div className="flex flex-wrap gap-3">
        <Button
          variant="go"
          disabled={answer.isPending}
          onClick={() => send({ topic, weeks })}
        >
          Aceptar
        </Button>
        {guiding && (
          <Button variant="outline" onClick={() => setChanging(true)}>
            Proponer otro tema u otro tiempo
          </Button>
        )}
      </div>
    </div>
  )
}
