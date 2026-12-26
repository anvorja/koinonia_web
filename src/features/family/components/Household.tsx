import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import {
  answerHome,
  bringMinor,
  inviteHome,
  leaveHome,
  openHome,
} from "@/features/family/api/family"
import type { Family, OwnMinor, Resident } from "@/features/family/api/family"
import { YesOrNo } from "@/features/family/components/YesOrNo"
import { useFamilyChange } from "@/features/family/hooks/useFamily"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"

export function Household({
  family: { home, invitations, minors, needs },
}: {
  family: Family
}) {
  const [writing, setWriting] = useState(false)
  const ready = needs === null
  return (
    <section className="max-w-3xl space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold">
          {home ? home.name : "Tu hogar"}
        </h2>
        <p className="max-w-prose">
          Quiénes viven juntos, sean familia o no. No guardamos la dirección.
        </p>
      </div>
      {invitations.length > 0 && (
        <ul className="divide-y rounded-2xl bg-card px-5">
          {invitations.map(({ id, home: name, by }) => (
            <li key={id} className="space-y-3 py-5">
              <h3 className="text-lg font-semibold break-words">
                {by ?? "Alguien"} te invita a «{name}»
              </h3>
              {home && (
                <p>Para entrar, sal primero del hogar en el que estás.</p>
              )}
              <YesOrNo id={id} about={name} yes="Entrar" answer={answerHome} />
            </li>
          ))}
        </ul>
      )}
      {home && (
        <ul className="divide-y rounded-2xl bg-card px-5">
          {home.residents.map((each) => (
            <ResidentItem
              key={each.id}
              resident={each}
              last={
                home.residents.filter((one) => !one.minor && one.active)
                  .length === 1
              }
            />
          ))}
        </ul>
      )}
      {home && ready && (
        <BringMinors
          minors={minors.filter(
            ({ id, status }) =>
              status === "CONFIRMED" &&
              !home.residents.some(({ minorId }) => minorId === id)
          )}
        />
      )}
      {writing ? (
        <HomeForm inviting={home !== null} onClose={() => setWriting(false)} />
      ) : (
        ready && (
          <Button variant="outline" onClick={() => setWriting(true)}>
            {home ? "Invitar a un adulto" : "Crear un hogar"}
          </Button>
        )
      )}
    </section>
  )
}

function ResidentItem({
  resident: { id, name, minor, active, self, removable },
  last,
}: {
  resident: Resident
  last: boolean
}) {
  const leave = useFamilyChange(leaveHome)
  const shown = name ?? "Sin nombre"
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
      <div>
        <h3 className="text-lg font-semibold break-words">
          {self ? `${shown} (tú)` : shown}
        </h3>
        {(minor || !active) && (
          <p className="text-muted-foreground">
            {minor ? "Menor de edad" : "Invitación enviada"}
          </p>
        )}
      </div>
      {removable && (
        <ConfirmAction
          label={self ? "Salir del hogar" : active ? "Quitar" : "Cancelar"}
          message={
            self
              ? last
                ? "Eres el último adulto. El hogar se borrará."
                : "También saldrán los menores que agregaste. Para volver, alguien del hogar debe invitarte."
              : active
                ? `${shown} dejará de aparecer en este hogar.`
                : `${shown} ya no podrá usar la invitación.`
          }
          confirmLabel={
            self ? "Sí, salir" : active ? "Sí, quitar" : "Sí, cancelar"
          }
          pendingLabel="Guardando…"
          change={leave}
          onConfirm={() => leave.mutate(id)}
        />
      )}
    </li>
  )
}

function BringMinors({ minors }: { minors: OwnMinor[] }) {
  const bring = useFamilyChange(bringMinor)
  return (
    <>
      {minors.map(({ id, legalName }) => (
        <Button
          key={id}
          variant="outline"
          className="mr-3 h-auto min-h-12 max-w-full py-2 whitespace-normal"
          disabled={bring.isPending}
          onClick={() => bring.mutate(id)}
        >
          Agregar a {legalName}
        </Button>
      ))}
      <FormResult error={bring.error} />
    </>
  )
}

/** Names a new home, or invites someone to the one there is. */
function HomeForm({
  inviting,
  onClose,
}: {
  inviting: boolean
  onClose: () => void
}) {
  const [text, setText] = useState("")
  const send = useFamilyChange(inviting ? inviteHome : openHome)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!send.isPending) send.mutate(text.trim(), { onSuccess: onClose })
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-5">
      <LabeledInput
        label={inviting ? "Código de su cuenta" : "Nombre del hogar"}
        help={
          inviting
            ? "Está en su perfil. Entrará solo si acepta."
            : "Por ejemplo: Casa de los Pérez. No escribas la dirección."
        }
        autoFocus
        autoComplete="off"
        autoCapitalize={inviting ? "characters" : "sentences"}
        spellCheck={!inviting}
        maxLength={inviting ? 20 : 60}
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          send.reset()
        }}
      />
      <FormResult error={send.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={send.isPending || !text.trim()}>
          {send.isPending ? "Guardando…" : inviting ? "Invitar" : "Crear"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
