import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import { putKey, removeKey } from "@/features/assistant/api/assistant"
import type { AssistantPanel } from "@/features/assistant/api/assistant"
import {
  useAssistantChange,
  useBalance,
} from "@/features/assistant/hooks/useAssistant"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { dayOf, formatDate, formatTime } from "@/lib/dates"

/** The only company that never says it. */
const BILLING = "https://platform.claude.com/settings/billing"

type Option = AssistantPanel["options"][number]

/** They are written once: nobody can read them again, not even here. */
export function Keys({ options }: { options: Option[] }) {
  return (
    <div className="space-y-3">
      <ul className="divide-y panel px-5">
        {options.map((each) => (
          <KeyRow key={each.model} option={each} />
        ))}
      </ul>
      <p className="max-w-prose text-sm text-muted-foreground">
        Se guardan cifradas y no se vuelven a mostrar. Pon también un límite de
        gasto en la página de cada empresa.
      </p>
    </div>
  )
}

function KeyRow({ option }: { option: Option }) {
  const { model, company, ready, keyEnding, keySince } = option
  const [writing, setWriting] = useState(false)
  const remove = useAssistantChange(removeKey)
  const balance = useBalance()
  return (
    <li className="space-y-3 py-4">
      <div>
        <h3 className="font-medium">{company}</h3>
        <p className="text-muted-foreground">
          {!ready
            ? "Sin clave."
            : keyEnding && keySince
              ? `Termina en ${keyEnding}. Puesta el ${formatDate(dayOf(keySince))}.`
              : "Clave puesta."}
        </p>
      </div>
      {writing ? (
        <KeyForm option={option} onClose={() => setWriting(false)} />
      ) : (
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            aria-label={`${ready ? "Cambiar" : "Poner"} clave de ${company}`}
            onClick={() => setWriting(true)}
          >
            {ready ? "Cambiar clave" : "Poner clave"}
          </Button>
          {ready && (
            <Button
              variant="outline"
              aria-label={`Ver saldo de ${company}`}
              disabled={balance.isPending}
              onClick={() => balance.mutate(model)}
            >
              {balance.isPending ? "Consultando…" : "Ver saldo"}
            </Button>
          )}
          {ready && (
            <ConfirmAction
              label="Quitar clave"
              message={`${option.title} deja de responder hasta que pongas otra clave. Si alguien más la vio, bórrala también en la página de ${company}.`}
              confirmLabel="Sí, quitarla"
              pendingLabel="Quitando…"
              change={remove}
              onConfirm={() => remove.mutate(model)}
            />
          )}
        </div>
      )}
      {ready && (
        <>
          <FormResult
            error={balance.error}
            done={
              !!balance.data?.balance &&
              `Saldo: ${balance.data.balance}, a las ${formatTime(new Date(balance.submittedAt).toISOString())}`
            }
          />
          {balance.data?.balance === null && (
            <p role="status" className="text-muted-foreground">
              {company} no informa el saldo por este medio.{" "}
              <a
                href={BILLING}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-primary underline underline-offset-4"
              >
                Míralo en su página
              </a>
              .
            </p>
          )}
        </>
      )}
    </li>
  )
}

function KeyForm({
  option: { model, company },
  onClose,
}: {
  option: Option
  onClose: () => void
}) {
  const [key, setKey] = useState("")
  const save = useAssistantChange(putKey)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (key.trim() && !save.isPending)
      save.mutate({ model, key: key.trim() }, { onSuccess: onClose })
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <LabeledInput
        label={`Clave de ${company}`}
        help="Le preguntamos a la empresa si sirve antes de guardarla. No gasta saldo."
        // Hidden while it is written, and never offered to be remembered.
        type="password"
        autoComplete="new-password"
        spellCheck={false}
        autoFocus
        value={key}
        onChange={(event) => {
          setKey(event.target.value)
          save.reset()
        }}
      />
      <FormResult error={save.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={!key.trim() || save.isPending}>
          {save.isPending ? "Comprobando…" : "Guardar clave"}
        </Button>
        <Button variant="outline" disabled={save.isPending} onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
