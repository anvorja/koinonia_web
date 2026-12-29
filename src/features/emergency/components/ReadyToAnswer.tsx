import type { ReactNode } from "react"
import { ErrorNotice } from "@/components/QueryState"
import type { Missing } from "@/features/emergency/api/emergency"
import { ConsentChoice } from "@/features/privacy/components/ConsentChoice"
import { PolicyLink } from "@/features/privacy/components/PolicyLink"
import { usePrivacy } from "@/features/privacy/hooks/usePrivacy"

/** What is missing before answering is said here, with the way to complete it. */
export function ReadyToAnswer({
  need,
  children,
}: {
  need: Missing | null
  children: ReactNode
}) {
  if (need === "ADULT") {
    return (
      <p className="max-w-prose">
        Un adulto responde por los menores de edad que lo acompañan. Si eres
        adulto, escribe tu fecha de nacimiento en «Tus datos».
      </p>
    )
  }
  return need === "CONSENT" ? <Permission>{children}</Permission> : children
}

function Permission({ children }: { children: ReactNode }) {
  const { data, error, refetch } = usePrivacy()
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  const keeping = data.choices.find(
    ({ purpose }) => purpose === "PERSONAL_DATA"
  )
  if (!keeping || keeping.status === "GIVEN") return children
  return (
    <div className="max-w-prose space-y-4">
      <p>Para guardar tu respuesta, primero danos permiso.</p>
      <ul className="panel px-5">
        <ConsentChoice privacy={data} choice={keeping} />
      </ul>
      <PolicyLink>Leer la política de datos</PolicyLink>
    </div>
  )
}
