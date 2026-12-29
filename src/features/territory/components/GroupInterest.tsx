import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import {
  useInterest,
  useInterestChange,
  useOwnArea,
} from "@/features/territory/hooks/useTerritory"
import { dayOf, formatDate } from "@/lib/dates"

/** For who finds no group near their home. It asks for nothing else than the wish. */
export function GroupInterest() {
  const { data } = useInterest()
  const change = useInterestChange()
  if (!data) return null
  const { since } = data
  return (
    <section
      aria-labelledby="quiero-un-grupo"
      className="max-w-3xl space-y-4 rounded-panel bg-secondary p-5"
    >
      <h2 id="quiero-un-grupo" className="text-lg font-semibold">
        {since ? "Esperas un grupo cerca de tu casa" : "¿No hay uno cerca?"}
      </h2>
      {since ? (
        <>
          <p className="max-w-prose">
            Lo pediste el {formatDate(dayOf(since))}. La iglesia decide si abre
            uno. Mientras tanto, puedes entrar a cualquiera de la lista.
          </p>
          <OwnArea />
        </>
      ) : (
        <p className="max-w-prose">
          Pídelo y te contamos en tu barrio. Los pastores y el coordinador de tu
          sector ven solo cuántas personas esperan, nunca tu nombre.
        </p>
      )}
      <FormResult error={change.error} />
      <Button
        variant={since ? "outline" : "default"}
        disabled={change.isPending}
        onClick={() => change.mutate(!since)}
      >
        {since ? "Ya no lo necesito" : "Quiero un grupo cerca de mi casa"}
      </Button>
    </section>
  )
}

function OwnArea() {
  const { data } = useOwnArea(true)
  if (!data) return null
  if (data.known === "AREA") {
    return (
      <p className="max-w-prose">
        Te contamos en <strong>{data.name}</strong>.
      </p>
    )
  }
  if (data.known === "OUTSIDE") {
    return (
      <p className="max-w-prose">
        Vives fuera de Cali. Te contamos aparte de los barrios.
      </p>
    )
  }
  return (
    <p className="max-w-prose">
      No sabemos en qué barrio contarte. Marca tu casa en{" "}
      <Link to="/comunidad/cerca" className="font-medium underline">
        Cerca de Ti
      </Link>{" "}
      o elige tu barrio en{" "}
      <Link to="/perfil/datos" className="font-medium underline">
        Tus datos
      </Link>
      .
    </p>
  )
}
