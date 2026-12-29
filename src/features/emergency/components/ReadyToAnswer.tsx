import type { ReactNode } from "react"
import { ErrorNotice } from "@/components/QueryState"
import type { Missing } from "@/features/emergency/api/emergency"
import { ConsentChoice } from "@/features/privacy/components/ConsentChoice"
import { PolicyLink } from "@/features/privacy/components/PolicyLink"
import { usePrivacy } from "@/features/privacy/hooks/usePrivacy"

/** What is missing before answering is said here, with the way to complete it. */
export function ReadyToAnswer({
  need,
  adult = "Un adulto responde por los menores de edad que lo acompañan. Si eres adulto, escribe tu fecha de nacimiento en «Tus datos».",
  why = "Para guardar tu respuesta, primero danos permiso.",
  children,
}: {
  need: Missing | null
  /** For minors, and for those who have not written their birth date. */
  adult?: string
  why?: string
  children: ReactNode
}) {
  if (need === "ADULT") {
    return <p className="max-w-prose">{adult}</p>
  }
  return need === "CONSENT" ? (
    <Permission why={why}>{children}</Permission>
  ) : (
    children
  )
}

function Permission({ why, children }: { why: string; children: ReactNode }) {
  const { data, error, refetch } = usePrivacy()
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  const keeping = data.choices.find(
    ({ purpose }) => purpose === "PERSONAL_DATA"
  )
  if (!keeping || keeping.status === "GIVEN") return children
  return (
    <div className="max-w-prose space-y-4">
      <p>{why}</p>
      <ul className="panel px-5">
        <ConsentChoice privacy={data} choice={keeping} />
      </ul>
      <PolicyLink>Leer la política de datos</PolicyLink>
    </div>
  )
}
