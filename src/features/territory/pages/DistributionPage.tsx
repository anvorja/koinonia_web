import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import type { Distribution } from "@/features/territory/api/territory"
import { ComunaItem } from "@/features/territory/components/ComunaItem"
import { useDistribution } from "@/features/territory/hooks/useTerritory"
import { useAuth } from "@/hooks/useAuth"
import { dayOf, formatDate, formatTime } from "@/lib/dates"

export function DistributionPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Comunidad por comunas"
        description="En qué partes de Cali vive la comunidad y si allí hay grupos en hogares. Son cantidades, sin nombres."
      />
      <RoleOnly
        allowed={account?.seesDistribution}
        denied="Tu cuenta no ve estas cifras."
      >
        <Comunas />
      </RoleOnly>
    </div>
  )
}

function Comunas() {
  const { data, error, refetch } = useDistribution()
  if (data) return <Found distribution={data} />
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  return (
    <div role="status">
      <span className="sr-only">Cargando</span>
      <div className="h-64 max-w-3xl rounded-panel bg-muted motion-safe:animate-pulse" />
    </div>
  )
}

function Found({ distribution }: { distribution: Distribution }) {
  const { total, comunas, outside, minimum, at, source } = distribution
  const most = Math.max(...comunas.map(({ people }) => people ?? 0), 1)
  return (
    <div className="max-w-3xl space-y-6">
      <div className="max-w-prose space-y-3">
        <p>
          {total === null
            ? `En algunas comunas hay menos de ${minimum} personas. No damos esos números, ni el total, para que nadie adivine quiénes son.`
            : total === 0
              ? "Nadie ha aceptado aparecer todavía."
              : `Se cuentan ${total} personas. Donde son menos de ${minimum} no damos el número, para que nadie adivine quiénes son.`}
        </p>
        <p className="text-muted-foreground">
          Solo contamos a quienes aceptaron aparecer en «Cerca de Ti» y marcaron
          su casa. La comunidad es más grande que estos números.
        </p>
      </div>
      {comunas.length > 0 && (
        <ul className="divide-y panel px-5">
          {comunas.map((each) => (
            <ComunaItem key={each.code ?? "rural"} comuna={each} most={most} />
          ))}
        </ul>
      )}
      {outside !== 0 && (
        <p>
          Fuera de Cali:{" "}
          {outside === null
            ? `menos de ${minimum} personas.`
            : `${outside} personas.`}
        </p>
      )}
      <p className="text-sm text-muted-foreground">
        Mapa: {source} Contado el {formatDate(dayOf(at))}, {formatTime(at)}
      </p>
    </div>
  )
}
