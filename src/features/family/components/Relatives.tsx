import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import {
  answerRelative,
  endRelative,
  proposeRelative,
} from "@/features/family/api/family"
import type { Relative, TieKind } from "@/features/family/api/family"
import { TieOptions } from "@/features/family/components/TieOptions"
import { YesOrNo } from "@/features/family/components/YesOrNo"
import { useFamilyChange } from "@/features/family/hooks/useFamily"
import { tieLabels } from "@/features/family/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"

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
        <ul className="divide-y rounded-2xl bg-card px-5">
          {relatives.map((each) => (
            <RelativeItem key={each.id} relative={each} />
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

function RelativeItem({ relative }: { relative: Relative }) {
  const end = useFamilyChange(endRelative)
  const { id, kind, sent, status } = relative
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
      </div>
      {waiting && !sent ? (
        <YesOrNo id={id} about={name} yes="Confirmar" answer={answerRelative} />
      ) : (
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
      )}
    </li>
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
