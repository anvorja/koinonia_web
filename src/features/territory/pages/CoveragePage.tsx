import { cn } from "cn"
import { Link } from "react-router"
import { Block } from "@/components/Block"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { buttonVariants } from "@/components/ui/button"
import { FigureList } from "@/features/indicators/components/FigureList"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import type { Summary } from "@/features/territory/api/territory"
import { CoverageItem } from "@/features/territory/components/CoverageItem"
import { useSummary } from "@/features/territory/hooks/useTerritory"
import { states } from "@/features/territory/labels"
import { useAuth } from "@/hooks/useAuth"
import { dayOf, formatDate, formatTime } from "@/lib/dates"

export function CoveragePage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Dónde faltan grupos"
        description="Cuántas personas esperan un grupo en cada barrio, sin nombres. Es una señal para ir y mirar: los grupos los abre la iglesia."
        actions={
          account?.seesWholeCity && (
            <Link
              to="/administracion/cobertura/sectores"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Barrios de cada sector
            </Link>
          )
        }
      />
      <RoleOnly
        allowed={account?.seesCoverage}
        denied="Tu cuenta no ve estas cifras."
      >
        <Coverage />
      </RoleOnly>
    </div>
  )
}

function Coverage() {
  const { data, error, refetch } = useSummary()
  if (data) return <Found summary={data} />
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  return (
    <div role="status">
      <span className="sr-only">Cargando</span>
      <div className="h-64 max-w-3xl rounded-panel bg-muted motion-safe:animate-pulse" />
    </div>
  )
}

function Found({ summary }: { summary: Summary }) {
  const { areas, needed, unplaced } = summary
  return (
    <div className="max-w-3xl space-y-8">
      <Reach summary={summary} />
      {areas.length === 0 && summary.ownAreas !== 0 && (
        <p className="panel px-5 py-6 text-muted-foreground">
          Todavía nadie espera un grupo en estos barrios, ni hay grupos en
          ellos.
        </p>
      )}
      {states.map(({ state, title, meaning }) => {
        const found = areas.filter((area) => area.state === state)
        return (
          found.length > 0 && (
            <section key={state} className="space-y-3">
              <h2 className="text-xl font-semibold">{title}</h2>
              <p className="max-w-prose text-muted-foreground">
                {meaning(needed)}
              </p>
              <ul className="divide-y panel px-5">
                {found.map((area) => (
                  <CoverageItem key={area.code} area={area} />
                ))}
              </ul>
            </section>
          )
        )
      })}
      {unplaced && (
        <Block title="Sin contar en ningún barrio">
          <FigureList
            rows={[
              {
                label: "No sabemos su barrio",
                meaning: "No marcaron su casa y su barrio no está en el mapa.",
                figure: summary.unknown,
              },
              {
                label: "Viven fuera de Cali",
                figure: summary.outside,
              },
              {
                label: "Grupos sin barrio en el mapa",
                meaning:
                  unplaced.length > 0
                    ? `${unplaced.join(", ")}. Su líder puede elegir el barrio de la lista en «Cambiar».`
                    : undefined,
                figure: unplaced.length,
              },
            ]}
          />
        </Block>
      )}
      <p className="text-sm text-muted-foreground">
        Mapa: {summary.source} Calculado el {formatDate(dayOf(summary.at))},{" "}
        {formatTime(summary.at)}
      </p>
    </div>
  )
}

function Reach({ summary }: { summary: Summary }) {
  const { wholeCity, ownAreas, sectors, interested } = summary
  if (ownAreas === 0) {
    return (
      <p className="max-w-prose">
        Tu sector todavía no tiene barrios. Pídele a un pastor que los elija.
      </p>
    )
  }
  return (
    <p className="max-w-prose">
      {wholeCity ? "Toda la ciudad" : sectors.join(", ")}.{" "}
      {interested === null
        ? "Algunas personas esperan en barrios donde son menos de 5. No damos esos números, ni el total, para que nadie adivine quiénes son."
        : interested === 0
          ? "Nadie espera un grupo."
          : `Esperan ${interested} personas. Donde son menos de 5 no damos el número, para que nadie adivine quiénes son.`}
    </p>
  )
}
