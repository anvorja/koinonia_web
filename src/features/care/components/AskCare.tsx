import { cn } from "cn"
import { useState } from "react"
import type { FormEvent } from "react"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { ErrorNotice } from "@/components/QueryState"
import { buttonVariants } from "@/components/ui/button"
import { askForCare } from "@/features/care/api/care"
import type { Help } from "@/features/care/api/care"
import { FormActions } from "@/features/care/components/FormActions"
import { HelpFields } from "@/features/care/components/HelpFields"
import { useCareChange } from "@/features/care/hooks/useCare"
import { useOwnData } from "@/features/people/hooks/usePeopleData"
import { ConsentChoice } from "@/features/privacy/components/ConsentChoice"
import { PolicyLink } from "@/features/privacy/components/PolicyLink"
import { usePrivacy } from "@/features/privacy/hooks/usePrivacy"

/** What is missing before asking is said here, with the way to complete it. */
export function AskCare() {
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
  if (keeping && keeping.status !== "GIVEN") {
    return (
      <>
        <p>Para guardar tu solicitud, primero danos permiso.</p>
        <ul className="panel px-5">
          <ConsentChoice privacy={privacy.data} choice={keeping} />
        </ul>
        <PolicyLink>Leer la política de datos</PolicyLink>
      </>
    )
  }
  const { personal, official } = own.data
  if (!personal?.address && !official?.address) {
    return (
      <>
        <p>
          Falta tu dirección. Escríbela en «Tus datos» y vuelve aquí. Nadie la
          ve hasta que aceptes una visita.
        </p>
        <Link to="/perfil/datos" className={cn(buttonVariants())}>
          Escribir mi dirección
        </Link>
      </>
    )
  }
  return <CareForm initial={[]} />
}

export function CareForm({
  initial,
  onClose,
}: {
  initial: Help[]
  onClose?: () => void
}) {
  const [help, setHelp] = useState(initial)
  const ask = useCareChange(askForCare)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!ask.isPending) ask.mutate(help, { onSuccess: onClose })
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <HelpFields
        label="¿Qué ayuda necesitas?"
        value={help}
        onChange={(value) => {
          setHelp(value)
          ask.reset()
        }}
      />
      <FormResult error={ask.error} />
      <FormActions
        label={
          ask.isPending
            ? "Enviando…"
            : onClose
              ? "Guardar"
              : "Pedir acompañamiento"
        }
        disabled={ask.isPending || help.length === 0}
        onClose={onClose}
      />
    </form>
  )
}
