import { Block } from "@/components/Block"
import { ErrorNotice } from "@/components/QueryState"
import type { ServiceSummary } from "@/features/indicators/api/indicators"
import { FigureList } from "@/features/indicators/components/FigureList"
import { useServiceSummary } from "@/features/indicators/hooks/useIndicators"
import { interestLabels, interests } from "@/features/newcomers/labels"
import { useAuth } from "@/hooks/useAuth"
import { dayOf, formatDate, formatTime } from "@/lib/dates"

/** Groups, volunteers, trips and new people at this moment. */
export function ServiceFigures() {
  const { data, error, refetch } = useServiceSummary()
  return (
    <section aria-labelledby="service-figures" className="space-y-8">
      <div className="max-w-prose space-y-1">
        <h2 id="service-figures" className="text-2xl font-semibold">
          Cómo servimos hoy
        </h2>
        <p className="text-muted-foreground">
          Lo que hay abierto en este momento y cuántos cupos quedan.
        </p>
      </div>
      {data ? (
        <Found summary={data} />
      ) : error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : (
        <div role="status">
          <span className="sr-only">Cargando</span>
          <div className="h-64 rounded-panel bg-muted motion-safe:animate-pulse" />
        </div>
      )}
    </section>
  )
}

function Found({
  summary: { groups, services, trips, newcomers, at },
}: {
  summary: ServiceSummary
}) {
  const { account } = useAuth()
  return (
    <>
      <div className="grid gap-8 lg:grid-cols-2">
        <Block
          title="Grupos en hogares"
          more={
            account?.seesCoverage
              ? {
                  to: "/administracion/cobertura",
                  label: "Ver dónde faltan",
                }
              : undefined
          }
        >
          <FigureList
            rows={[
              {
                label: "Grupos que reciben personas",
                meaning: "Aprobados, con líder y sin pausa.",
                figure: groups.open,
              },
              { label: "Cupos libres en grupos", figure: groups.free },
              { label: "Grupos llenos", figure: groups.full },
            ]}
          />
        </Block>
        <Block
          title="Voluntariado"
          more={{ to: "/voluntariado", label: "Ver los servicios" }}
        >
          <FigureList
            rows={[
              { label: "Servicios abiertos", figure: services.open },
              { label: "Cupos libres para servir", figure: services.free },
              {
                label: "Sin nadie todavía",
                meaning: "Servicios en los que nadie se ha ofrecido.",
                figure: services.empty,
              },
              {
                label: "Se ofrecieron y esperan respuesta",
                figure: services.asked,
              },
            ]}
          />
        </Block>
        <Block
          title="Transporte"
          more={{ to: "/transporte", label: "Ver los viajes" }}
        >
          <FigureList
            rows={[
              { label: "Viajes por salir", figure: trips.open },
              { label: "Cupos libres en carros", figure: trips.free },
              {
                label: "Cupos pedidos sin respuesta",
                figure: trips.asked,
              },
            ]}
          />
        </Block>
        <Block
          title="Personas nuevas"
          more={{ to: "/administracion/nuevos", label: "Ver quién espera" }}
        >
          <FigureList
            rows={[
              {
                label: `Llegaron en los últimos ${newcomers.days} días`,
                meaning: "Pidieron compañía o las registró el equipo.",
                figure: newcomers.arrived,
              },
              { label: "Esperan a alguien", figure: newcomers.waiting },
              {
                label: "Acompañadas, sin la primera conversación",
                figure: newcomers.silent,
              },
              { label: "Acompañadas y contactadas", figure: newcomers.talked },
            ]}
          />
        </Block>
        <Block title="Qué buscan las personas nuevas">
          <FigureList
            rows={interests.map((each) => ({
              label: interestLabels[each],
              figure: newcomers.interests[each],
            }))}
          />
          <p className="text-muted-foreground">
            Una persona puede buscar varias cosas.
          </p>
        </Block>
      </div>
      <p className="text-muted-foreground">
        Contado el {formatDate(dayOf(at))}, {formatTime(at)}
      </p>
    </>
  )
}
