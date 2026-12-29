import { useMutation } from "@tanstack/react-query"
import { cn } from "cn"
import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button, buttonVariants } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import {
  acceptCareVisitFor,
  cancelCareVisit,
  closeCare,
  giveCare,
  proposeCareVisit,
  readCarePhone,
  talkedAboutCare,
} from "@/features/care/api/care"
import type { CareCase, CareDesk, CarePerson } from "@/features/care/api/care"
import { FormActions } from "@/features/care/components/FormActions"
import { useCareChange } from "@/features/care/hooks/useCare"
import { listHelp, listNames, whenOf } from "@/features/care/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { dayOf, formatDate, today } from "@/lib/dates"

type Props = { care: CareCase; desk: CareDesk }

const visitTitles = {
  PROPOSED: "Visita propuesta",
  ACCEPTED: "Visita aceptada",
  DECLINED: "No quiso la visita",
  DONE: "Última visita",
  CANCELLED: "Visita cancelada",
}

export function CaseItem({ care, desk }: Props) {
  const [open, setOpen] = useState<"responsible" | "visit" | null>(null)
  const take = useCareChange(giveCare)
  const talked = useCareChange(talkedAboutCare)
  const end = useCareChange(closeCare)
  const name = care.name ?? "Sin nombre"
  const close = () => setOpen(null)
  const { visit } = care
  const going = visit?.status === "PROPOSED" || visit?.status === "ACCEPTED"
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">{name}</h3>
        {care.status === "ACTIVE" && !care.mine && (
          <p className="font-medium">
            Responsable: {care.responsible ?? "Sin nombre"}
          </p>
        )}
        <p>Ayuda: {listHelp(care.help)}</p>
        {visit && (
          <>
            <p>
              <span className="font-medium">{visitTitles[visit.status]}:</span>{" "}
              {whenOf(visit)}
            </p>
            <p className="break-words">Van: {listNames(visit.companions)}</p>
          </>
        )}
        <p className="text-muted-foreground">
          Desde el {formatDate(dayOf(care.createdAt))}.{" "}
          {care.visitsDone === 0
            ? "Todavía sin visitas."
            : care.visitsDone === 1
              ? "Una visita hecha."
              : `${care.visitsDone} visitas hechas.`}
        </p>
      </div>
      {care.mine && care.talkPending && (
        <p className="max-w-prose font-medium">
          Ya hubo una visita. Pregúntale cómo le fue antes de proponer otra.
        </p>
      )}
      {open === "visit" ? (
        <VisitForm care={care} companions={desk.companions} onClose={close} />
      ) : open === "responsible" ? (
        <ResponsibleForm care={care} team={desk.team} onClose={close} />
      ) : (
        <>
          {care.mine && <PhoneReader id={care.id} />}
          <FormResult error={take.error ?? talked.error} />
          <div className="flex flex-wrap gap-3">
            {care.status === "WAITING" && (
              <Button
                aria-label={`Yo me encargo de ${name}`}
                disabled={take.isPending}
                onClick={() =>
                  take.mutate({ id: care.id, version: care.version })
                }
              >
                {take.isPending ? "Un momento…" : "Yo me encargo"}
              </Button>
            )}
            {care.mine && care.talkPending && (
              <Button
                disabled={talked.isPending}
                onClick={() => talked.mutate(care)}
              >
                Ya hablé con la persona
              </Button>
            )}
            {care.mine && !care.talkPending && !going && (
              <Button onClick={() => setOpen("visit")}>
                Proponer una visita
              </Button>
            )}
            {care.mine && going && <OpenVisit care={care} />}
            <Button
              variant="outline"
              aria-label={`Elegir quién se encarga de ${name}`}
              onClick={() => setOpen("responsible")}
            >
              Elegir quién se encarga
            </Button>
            <ConfirmAction
              label="Cerrar el caso"
              message={`${name} ya no necesita acompañamiento. Si hay una visita pendiente, se cancela. El caso se borra a los 90 días.`}
              confirmLabel="Sí, cerrarlo"
              pendingLabel="Cerrando…"
              change={end}
              onConfirm={() => end.mutate(care)}
            />
          </div>
        </>
      )}
    </li>
  )
}

function OpenVisit({ care }: { care: CareCase }) {
  const accept = useCareChange(acceptCareVisitFor)
  const cancel = useCareChange(cancelCareVisit)
  if (!care.visit) return null
  const visit = { id: care.id, visitId: care.visit.id }
  return (
    <>
      {care.visit.status === "PROPOSED" && !care.usesApp && (
        <ConfirmAction
          label="La persona aceptó"
          danger={false}
          message={`Confirma que ${care.name ?? "la persona"} sabe el día, la hora y quiénes van, y dijo que sí. Quienes van verán su dirección.`}
          confirmLabel="Sí, aceptó"
          pendingLabel="Guardando…"
          change={accept}
          onConfirm={() => accept.mutate(visit)}
        />
      )}
      <ConfirmAction
        label="Cancelar la visita"
        message="Avisamos a quienes iban y a la persona. Después puedes proponer otra."
        confirmLabel="Sí, cancelarla"
        pendingLabel="Cancelando…"
        change={cancel}
        onConfirm={() => cancel.mutate(visit)}
      />
    </>
  )
}

/** Each reading is recorded, so it happens only when asked for. */
function PhoneReader({ id }: { id: string }) {
  const reading = useMutation({
    mutationFn: () => readCarePhone(id),
    gcTime: 0,
  })
  if (reading.data) {
    const { phone } = reading.data
    return phone ? (
      <a
        href={`tel:${phone}`}
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        Llamar al {phone}
      </a>
    ) : (
      <p role="status">
        No tenemos un teléfono al que haya permitido que le llamemos.
      </p>
    )
  }
  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        disabled={reading.isPending}
        onClick={() => reading.mutate()}
      >
        {reading.isPending ? "Abriendo…" : "Ver el teléfono"}
      </Button>
      <FormResult error={reading.error} />
    </div>
  )
}

function VisitForm({
  care,
  companions,
  onClose,
}: {
  care: CareCase
  companions: CarePerson[]
  onClose: () => void
}) {
  const [day, setDay] = useState("")
  const [at, setAt] = useState("")
  const [chosen, setChosen] = useState<string[]>([])
  const propose = useCareChange(proposeCareVisit)
  const first = care.visitsDone === 0
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const { id, version } = care
    if (!propose.isPending)
      propose.mutate(
        { id, version, day, at, companions: chosen },
        { onSuccess: onClose }
      )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Proponer una visita"
      className="max-w-xl space-y-5"
    >
      <LabeledInput
        label="Día"
        type="date"
        min={today()}
        value={day}
        onChange={(event) => {
          setDay(event.target.value)
          propose.reset()
        }}
      />
      <LabeledInput
        label="Hora"
        type="time"
        value={at}
        onChange={(event) => {
          setAt(event.target.value)
          propose.reset()
        }}
      />
      <fieldset className="space-y-1">
        <legend className="font-medium">Quiénes van</legend>
        <p className="text-muted-foreground">
          {first
            ? "La primera visita la hacen dos personas o más, máximo cuatro."
            : "Máximo cuatro personas."}
        </p>
        {companions.length === 0 && (
          <p>
            Todavía nadie tiene autorización para estar con personas
            vulnerables. Un pastor la da en «Tareas delicadas».
          </p>
        )}
        {companions.map(({ id, name }) => (
          <Check
            key={id}
            label={name ?? "Sin nombre"}
            checked={chosen.includes(id)}
            onChange={(checked) => {
              setChosen(
                checked ? [...chosen, id] : chosen.filter((each) => each !== id)
              )
              propose.reset()
            }}
          />
        ))}
      </fieldset>
      <FormResult error={propose.error} />
      <FormActions
        label={propose.isPending ? "Enviando…" : "Proponer la visita"}
        disabled={
          propose.isPending || !day || !at || chosen.length < (first ? 2 : 1)
        }
        onClose={onClose}
      />
    </form>
  )
}

function ResponsibleForm({
  care,
  team,
  onClose,
}: {
  care: CareCase
  team: CarePerson[]
  onClose: () => void
}) {
  const [accountId, setAccountId] = useState("")
  const give = useCareChange(giveCare)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const { id, version } = care
    if (accountId && !give.isPending)
      give.mutate({ id, version, accountId }, { onSuccess: onClose })
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
      <LabeledSelect
        label="Quién se encarga"
        help="Le avisamos. Solo esa persona propone las visitas."
        value={accountId}
        onChange={(event) => {
          setAccountId(event.target.value)
          give.reset()
        }}
      >
        <option value="">Elige a una persona</option>
        {team.map(({ id, name }) => (
          <option key={id} value={id}>
            {name ?? "Sin nombre"}
          </option>
        ))}
      </LabeledSelect>
      <FormResult error={give.error} />
      <FormActions
        label="Guardar"
        disabled={give.isPending || !accountId}
        onClose={onClose}
      />
    </form>
  )
}
