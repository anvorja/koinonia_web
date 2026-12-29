import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import {
  answerCorrection,
  answerRelative,
  correctRelative,
  endRelative,
  proposeRelative,
} from "@/features/family/api/family"
import type { Relative, TieKind } from "@/features/family/api/family"
import { TieOptions } from "@/features/family/components/TieOptions"
import { YesOrNo } from "@/features/family/components/YesOrNo"
import { useFamilyChange } from "@/features/family/hooks/useFamily"
import { tieLabels } from "@/features/family/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { dayOf, formatDate } from "@/lib/dates"

export function Relatives({
  relatives,
  ready,
}: {
  relatives: Relative[]
  ready: boolean
}) {
  const [adding, setAdding] = useState(false)
  return (
    <section className="max-w-3xl space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold">Parentesco</h2>
        <p className="max-w-prose">
          Cuenta cuando los dos lo confirman. Cada uno ve el nombre del otro y
          nada más.
        </p>
      </div>
      {relatives.length > 0 && (
        <ul className="divide-y panel px-5">
          {relatives.map((each) => (
            <RelativeItem key={each.id} relative={each} ready={ready} />
          ))}
        </ul>
      )}
      {adding ? (
        <RelativeForm onClose={() => setAdding(false)} />
      ) : (
        ready && (
          <Button variant="outline" onClick={() => setAdding(true)}>
            Agregar familiar
          </Button>
        )
      )}
    </section>
  )
}

function RelativeItem({
  relative,
  ready,
}: {
  relative: Relative
  ready: boolean
}) {
  const [correcting, setCorrecting] = useState(false)
  const end = useFamilyChange(endRelative)
  const { id, kind, sent, status, since, change } = relative
  const name = relative.name ?? "Sin nombre"
  const waiting = status === "PENDING"
  return (
    <li className="space-y-3 py-5 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:space-y-0 sm:gap-x-6 sm:gap-y-3">
      <div>
        <h3 className="text-lg font-semibold break-words">{name}</h3>
        <p className="text-muted-foreground">
          {waiting && !sent ? "Dice que para ti es: " : ""}
          {tieLabels[kind]}
        </p>
        {waiting && sent && <p>Esperas su respuesta</p>}
        {since && (
          <p className="text-muted-foreground">
            Desde el {formatDate(dayOf(since))}
          </p>
        )}
        {change && (
          <p>
            {change.sent
              ? "Esperas que confirme el cambio a: "
              : "Pide cambiarlo. Dice que para ti es: "}
            {tieLabels[change.kind]}
          </p>
        )}
      </div>
      {waiting && !sent ? (
        <YesOrNo id={id} about={name} yes="Confirmar" answer={answerRelative} />
      ) : correcting ? (
        <CorrectionForm
          relative={relative}
          onClose={() => setCorrecting(false)}
        />
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          {change && !change.sent && (
            <YesOrNo
              id={id}
              about={name}
              yes="Confirmar cambio"
              answer={answerCorrection}
            />
          )}
          {change?.sent && <CancelCorrection id={id} />}
          {!waiting && !change && ready && (
            <Button
              variant="outline"
              aria-label={`Corregir el parentesco con ${name}`}
              onClick={() => setCorrecting(true)}
            >
              Corregir
            </Button>
          )}
          <ConfirmAction
            label={waiting ? "Cancelar solicitud" : "Quitar"}
            message={
              waiting
                ? `${name} ya no podrá confirmarlo.`
                : `Tú y ${name} dejarán de aparecer como familiares. Para volver, uno lo pide y el otro confirma.`
            }
            confirmLabel={waiting ? "Sí, cancelar" : "Sí, quitar"}
            pendingLabel="Guardando…"
            change={end}
            onConfirm={() => end.mutate(id)}
          />
        </div>
      )}
    </li>
  )
}

function CancelCorrection({ id }: { id: string }) {
  const cancel = useFamilyChange(answerCorrection)
  return (
    <>
      <Button
        variant="outline"
        disabled={cancel.isPending}
        onClick={() => cancel.mutate({ id, accepted: false })}
      >
        Cancelar cambio
      </Button>
      <FormResult error={cancel.error} />
    </>
  )
}

function CorrectionForm({
  relative: { id, kind: current },
  onClose,
}: {
  relative: Relative
  onClose: () => void
}) {
  const [kind, setKind] = useState(current)
  const send = useFamilyChange(correctRelative)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!send.isPending) send.mutate({ id, kind }, { onSuccess: onClose })
  }
  return (
    <form onSubmit={submit} noValidate className="w-full max-w-xl space-y-5">
      <LabeledSelect
        label="¿Qué es de ti?"
        help="Cambia cuando la otra persona lo confirme."
        value={kind}
        onChange={(event) => {
          setKind(event.target.value as TieKind)
          send.reset()
        }}
      >
        <TieOptions labels={tieLabels} />
      </LabeledSelect>
      <FormResult error={send.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={send.isPending || kind === current}>
          {send.isPending ? "Enviando…" : "Pedir que confirme"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}

function RelativeForm({ onClose }: { onClose: () => void }) {
  const [code, setCode] = useState("")
  const [kind, setKind] = useState<TieKind | "">("")
  const send = useFamilyChange(proposeRelative)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (kind && !send.isPending)
      send.mutate({ code: code.trim(), kind }, { onSuccess: onClose })
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-5">
      <LabeledInput
        label="Código de su cuenta"
        help="Está en su perfil. Pídeselo."
        autoFocus
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        maxLength={20}
        value={code}
        onChange={(event) => {
          setCode(event.target.value)
          send.reset()
        }}
      />
      <LabeledSelect
        label="¿Qué es de ti?"
        value={kind}
        onChange={(event) => setKind(event.target.value as TieKind)}
      >
        <TieOptions labels={tieLabels} />
      </LabeledSelect>
      <FormResult error={send.error} />
      <div className="flex flex-wrap gap-3">
        <Button
          type="submit"
          disabled={send.isPending || !code.trim() || !kind}
        >
          {send.isPending ? "Enviando…" : "Pedir que confirme"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
