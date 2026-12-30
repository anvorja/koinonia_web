import { cn } from "cn"
import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button, buttonVariants } from "@/components/ui/button"
import { LabeledSelect, LabeledTextarea } from "@/components/ui/labeled"
import {
  endCompany,
  giveCompany,
  recordContact,
  releaseCompany,
} from "@/features/newcomers/api/newcomers"
import type {
  NewcomerCase,
  NewcomerDesk,
} from "@/features/newcomers/api/newcomers"
import { useNewcomerChange } from "@/features/newcomers/hooks/useNewcomers"
import { channelLabels, listInterests } from "@/features/newcomers/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { useAuth } from "@/hooks/useAuth"
import { dayOf, formatDate } from "@/lib/dates"
import { isTechnical } from "@/lib/people"

type Props = { person: NewcomerCase; team: NewcomerDesk["team"] }

export function NewcomerItem({ person, team }: Props) {
  const { account } = useAuth()
  const [open, setOpen] = useState<"contact" | "companion" | null>(null)
  const take = useNewcomerChange(giveCompany)
  const release = useNewcomerChange(releaseCompany)
  const end = useNewcomerChange(endCompany)
  const name = person.name ?? "Sin nombre"
  const close = () => setOpen(null)
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <p className="font-semibold break-words">{name}</p>
        {!person.waiting && !person.mine && (
          <p className="font-medium">
            Acompaña {person.companion ?? "alguien del equipo"}
          </p>
        )}
        <p>
          Prefiere: {channelLabels[person.channel]}
          {person.phone && `, ${person.phone}`}
        </p>
        {person.interests.length > 0 && (
          <p>Le interesa: {listInterests(person.interests)}</p>
        )}
        {person.message && (
          <p className="max-w-prose break-words whitespace-pre-line">
            «{person.message}»
          </p>
        )}
        {person.nextStep && (
          <p className="max-w-prose break-words whitespace-pre-line">
            <span className="font-medium">Próximo paso:</span> {person.nextStep}
          </p>
        )}
        <p className="text-muted-foreground">
          {person.guest ? "Nos visitó" : "Lo pidió"} el{" "}
          {formatDate(dayOf(person.createdAt))}.{" "}
          {person.contactedAt
            ? `Hablaron el ${formatDate(dayOf(person.contactedAt))}`
            : !person.waiting && "Todavía no han hablado"}
        </p>
      </div>
      {open === "contact" ? (
        <ContactForm person={person} onClose={close} />
      ) : open === "companion" ? (
        <CompanionForm person={person} team={team} onClose={close} />
      ) : (
        <>
          <FormResult error={take.error} />
          <div className="flex flex-wrap gap-3">
            {person.waiting && !isTechnical(account) && (
              <Button
                aria-label={`Yo acompaño a ${name}`}
                disabled={take.isPending}
                onClick={() => take.mutate(person)}
              >
                {take.isPending ? "Un momento…" : "Yo le acompaño"}
              </Button>
            )}
            {person.phone && (
              <a
                href={
                  person.channel === "WHATSAPP"
                    ? `https://wa.me/${person.phone.replace("+", "")}`
                    : `tel:${person.phone}`
                }
                target={person.channel === "WHATSAPP" ? "_blank" : undefined}
                rel="noreferrer"
                className={cn(buttonVariants())}
              >
                {person.channel === "WHATSAPP" ? "Abrir WhatsApp" : "Llamar"}
              </a>
            )}
            {person.mine && (
              <Button variant="outline" onClick={() => setOpen("contact")}>
                Ya hablamos
              </Button>
            )}
            {team.length > 0 && (
              <Button
                variant="outline"
                aria-label={`Elegir quién acompaña a ${name}`}
                onClick={() => setOpen("companion")}
              >
                Elegir quién acompaña
              </Button>
            )}
            {person.mine && (
              <ConfirmAction
                label="Que siga otra persona"
                message={`${name} vuelve a la lista de espera y dejas de ver sus datos.`}
                confirmLabel="Sí, que siga otra persona"
                pendingLabel="Guardando…"
                change={release}
                onConfirm={() => release.mutate(person)}
              />
            )}
            {(person.mine || team.length > 0) && (
              <ConfirmAction
                label="Terminar"
                message={`Borramos los datos de ${name} de esta lista. No se puede deshacer.`}
                confirmLabel="Sí, terminar"
                pendingLabel="Borrando…"
                change={end}
                onConfirm={() => end.mutate(person)}
              />
            )}
          </div>
        </>
      )}
    </li>
  )
}

function ContactForm({
  person,
  onClose,
}: {
  person: NewcomerCase
  onClose: () => void
}) {
  const [nextStep, setNextStep] = useState(person.nextStep ?? "")
  const save = useNewcomerChange(recordContact)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const { id, version } = person
    if (!save.isPending)
      save.mutate({ id, version, nextStep }, { onSuccess: onClose })
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
      <LabeledTextarea
        label="Próximo paso (opcional)"
        autoFocus
        rows={3}
        maxLength={300}
        help={`${person.guest ? "Para que lo recuerdes." : "Esa persona lo lee."} Por ejemplo: nos vemos el domingo a las 9:45 en la entrada. No escribas nada privado.`}
        value={nextStep}
        onChange={(event) => {
          setNextStep(event.target.value)
          save.reset()
        }}
      />
      <FormResult error={save.error} />
      <FormActions pending={save.isPending} label="Guardar" onClose={onClose} />
    </form>
  )
}

function CompanionForm({
  person,
  team,
  onClose,
}: Props & { onClose: () => void }) {
  const [accountId, setAccountId] = useState("")
  const give = useNewcomerChange(giveCompany)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const { id, version } = person
    if (accountId && !give.isPending)
      give.mutate({ id, version, accountId }, { onSuccess: onClose })
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
      <LabeledSelect
        label="Quién acompaña"
        help="Le avisamos."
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
        pending={give.isPending || !accountId}
        label="Guardar"
        onClose={onClose}
      />
    </form>
  )
}

function FormActions({
  pending,
  label,
  onClose,
}: {
  pending: boolean
  label: string
  onClose: () => void
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <Button type="submit" variant="go" disabled={pending}>
        {label}
      </Button>
      <Button type="button" variant="outline" onClick={onClose}>
        Volver
      </Button>
    </div>
  )
}
