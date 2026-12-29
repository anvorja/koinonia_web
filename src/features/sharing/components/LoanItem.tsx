import { useState } from "react"
import type { FormEvent } from "react"
import { cn } from "cn"
import { FormResult } from "@/components/FormResult"
import { Button, buttonVariants } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import {
  answerLoan,
  cancelLoan,
  confirmLoan,
  reportLoan,
} from "@/features/sharing/api/sharing"
import type { Loan } from "@/features/sharing/api/sharing"
import { ReasonForm } from "@/features/sharing/components/ReasonForm"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"
import { daysOf, describeLoan } from "@/features/sharing/labels"
import { today } from "@/lib/dates"

export function LoanItem({ loan, lending }: { loan: Loan; lending: boolean }) {
  const [open, setOpen] = useState<"yes" | "problem" | null>(null)
  const answer = useSharingChange(answerLoan)
  const cancel = useSharingChange(cancelLoan)
  const confirm = useSharingChange(confirmLoan)
  const report = useSharingChange(reportLoan)
  const { id, status, out, iSaid } = loan
  const other = loan.other ?? "la otra persona"
  const back = status === "LENT"
  const mayConfirm =
    !iSaid && (back || (status === "ACCEPTED" && loan.firstDay <= today()))
  const told = loan.problems.some(({ mine, outcome }) => mine && !outcome)
  const close = () => setOpen(null)
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h4 className="font-semibold break-words">{loan.title}</h4>
        <p className="font-medium break-words">
          {describeLoan(loan, lending, other)}
        </p>
        <p className="break-words">
          {lending ? "Lo pidió" : "Es de"} {loan.other ?? "Sin nombre"}
        </p>
        <p>{daysOf(loan)}</p>
        {!lending && (
          <p className="max-w-prose break-words whitespace-pre-line">
            Condiciones: {loan.conditions}
          </p>
        )}
        {loan.message && (
          <p className="max-w-prose break-words whitespace-pre-line text-muted-foreground">
            «{loan.message}»
          </p>
        )}
      </div>
      {loan.phone && (
        <a
          href={`tel:${loan.phone}`}
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Llamar al {loan.phone}
        </a>
      )}
      {loan.problems.map(({ text, mine, outcome, createdAt }) => (
        <div key={createdAt} className="max-w-prose space-y-1 border-l-2 pl-4">
          <p className="break-words whitespace-pre-line">
            <span className="font-medium">
              {mine ? "Contaste" : `${other} contó`}:
            </span>{" "}
            {text}
          </p>
          <p className="break-words whitespace-pre-line">
            {outcome ? (
              <>
                <span className="font-medium">Qué acordaron:</span> {outcome}
              </>
            ) : (
              "Un pastor va a hablar con ustedes dos."
            )}
          </p>
        </div>
      ))}
      {open === "yes" ? (
        <AcceptForm loan={loan} onClose={close} />
      ) : open === "problem" ? (
        <ReasonForm
          label="¿Qué pasó?"
          help={`Lo leen ${other} y los pastores. Un pastor los ayuda a hablarlo.`}
          action="Enviar"
          change={report}
          onSend={(text) => report.mutate({ id, text }, { onSuccess: close })}
          onClose={close}
        />
      ) : (
        <>
          <FormResult error={answer.error} />
          <div className="flex flex-wrap gap-3">
            {lending && status === "ASKED" && (
              <>
                <Button variant="go" onClick={() => setOpen("yes")}>
                  Aceptar
                </Button>
                <Button
                  variant="outline"
                  disabled={answer.isPending}
                  onClick={() => answer.mutate({ id, accepted: false })}
                >
                  No, gracias
                </Button>
              </>
            )}
            {mayConfirm && (
              <ConfirmAction
                label={back ? "Ya se devolvió" : "Ya se entregó"}
                danger={false}
                message={
                  back
                    ? "Cuando los dos lo confirmen, el préstamo termina."
                    : "Cuando los dos lo confirmen, empieza el préstamo."
                }
                confirmLabel={back ? "Sí, se devolvió" : "Sí, se entregó"}
                pendingLabel="Guardando…"
                change={confirm}
                onConfirm={() => confirm.mutate({ id, back })}
              />
            )}
            {!out &&
              (status === "ACCEPTED" || (status === "ASKED" && !lending)) && (
                <ConfirmAction
                  label="Cancelar"
                  message={`Le avisamos a ${other} y los días quedan libres.`}
                  confirmLabel="Sí, cancelar"
                  pendingLabel="Cancelando…"
                  change={cancel}
                  onConfirm={() => cancel.mutate(id)}
                />
              )}
            {(out || status === "BACK") && !told && (
              <Button variant="outline" onClick={() => setOpen("problem")}>
                Contar que algo salió mal
              </Button>
            )}
          </div>
        </>
      )}
    </li>
  )
}

function AcceptForm({ loan, onClose }: { loan: Loan; onClose: () => void }) {
  const [phone, setPhone] = useState("")
  const accept = useSharingChange(answerLoan)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!accept.isPending)
      accept.mutate(
        { id: loan.id, accepted: true, phone },
        { onSuccess: onClose }
      )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={`Aceptar el préstamo de ${loan.title}`}
      className="max-w-xl space-y-4"
    >
      <LabeledInput
        label="Tu teléfono (opcional)"
        type="tel"
        autoComplete="tel"
        maxLength={20}
        help={`Para acordar la entrega. Lo ve solo ${loan.other ?? "quien lo pidió"}, y hasta la devolución.`}
        value={phone}
        onChange={(event) => {
          setPhone(event.target.value)
          accept.reset()
        }}
      />
      <p>Nadie más podrá pedirlo para esos días.</p>
      <FormResult error={accept.error} />
      <FormActions
        label={accept.isPending ? "Guardando…" : "Aceptar el préstamo"}
        disabled={accept.isPending}
        onClose={onClose}
      />
    </form>
  )
}
