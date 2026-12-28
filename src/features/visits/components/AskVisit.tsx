import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import { useOwnData } from "@/features/people/hooks/usePeopleData"
import { ConsentChoice } from "@/features/privacy/components/ConsentChoice"
import { PolicyLink } from "@/features/privacy/components/PolicyLink"
import { usePrivacy } from "@/features/privacy/hooks/usePrivacy"
import { useAskForVisit } from "@/features/visits/hooks/useVisits"

/** Asks for a visit. What is missing is completed here, without going to another page. */
export function AskVisit() {
  const own = useOwnData()
  const privacy = usePrivacy()
  const error = own.error ?? privacy.error
  if (error) {
    return (
      <ErrorNotice
        error={error}
        onRetry={() => void Promise.all([own.refetch(), privacy.refetch()])}
      />
    )
  }
  if (!own.data || !privacy.data) return <p role="status">Cargando…</p>
  const keeping = privacy.data.choices.find(
    ({ purpose }) => purpose === "PERSONAL_DATA"
  )
  const { personal, official } = own.data
  return (
    <>
      <p>
        Si estás pasando por una enfermedad, una pérdida o un momento difícil,
        alguien puede ir a verte. No hace falta que escribas el motivo.
      </p>
      {keeping && keeping.status !== "GIVEN" ? (
        <>
          <p>Para saber a dónde ir, primero danos permiso.</p>
          <ul className="panel px-5">
            <ConsentChoice privacy={privacy.data} choice={keeping} />
          </ul>
          <PolicyLink>Leer la política de datos</PolicyLink>
        </>
      ) : (
        <Where address={personal?.address ?? official?.address ?? null} />
      )}
      <p className="text-muted-foreground">
        En una emergencia, llama primero al 123.
      </p>
    </>
  )
}

function Where({ address }: { address: string | null }) {
  const ask = useAskForVisit()
  /** Null while the known address is the right one. */
  const [written, setWritten] = useState<string | null>(null)
  const writing = written !== null || address === null
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!ask.isPending) ask.mutate(writing ? (written ?? "") : null)
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {writing ? (
        <LabeledInput
          label="¿A qué dirección vamos?"
          value={written ?? ""}
          maxLength={160}
          autoComplete="street-address"
          help="Queda guardada en «Tus datos». La ven la oficina y quien vaya a tu casa, nunca la comunidad."
          onChange={(event) => {
            setWritten(event.target.value)
            ask.reset()
          }}
        />
      ) : (
        <div className="space-y-1">
          <p>Iremos a esta dirección:</p>
          <p className="text-lg font-semibold break-words">{address}</p>
          <p className="text-muted-foreground">
            La ven la oficina y quien vaya a tu casa.
          </p>
        </div>
      )}
      <FormResult error={ask.error} />
      <div className="flex flex-wrap gap-3">
        <Button
          variant="go"
          type="submit"
          disabled={ask.isPending || (writing && !written?.trim())}
        >
          {ask.isPending ? "Enviando…" : "Quiero que me visiten"}
        </Button>
        {!writing && (
          <Button
            type="button"
            variant="outline"
            disabled={ask.isPending}
            onClick={() => setWritten(address)}
          >
            Cambiar dirección
          </Button>
        )}
      </div>
    </form>
  )
}
