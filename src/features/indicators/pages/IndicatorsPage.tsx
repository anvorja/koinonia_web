import { Block } from "@/components/Block"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import type { Indicators, Missing } from "@/features/indicators/api/indicators"
import { FigureList } from "@/features/indicators/components/FigureList"
import type { FigureRow } from "@/features/indicators/components/FigureList"
import { ServiceFigures } from "@/features/indicators/components/ServiceFigures"
import { useIndicators } from "@/features/indicators/hooks/useIndicators"
import type { Baptism, Membership } from "@/features/people/api/people"
import { baptismLabels, membershipLabels } from "@/features/people/labels"
import { OfficeOnly } from "@/features/records/components/OfficeOnly"
import { dayOf, formatDate, formatTime } from "@/lib/dates"
import { roleLabels, roles } from "@/lib/roles"

const memberships: Membership[] = [
  "NEWCOMER",
  "RECOGNIZED",
  "MEMBER",
  "INACTIVE",
]
const baptisms: Baptism[] = ["CONFIRMED", "NOT_BAPTIZED", "UNVERIFIED"]
const missing: [Missing, string, string?][] = [
  ["BIRTH_DATE", "Sin fecha de nacimiento"],
  ["EMAIL", "Sin correo", "No se les puede dar acceso a Koinonía."],
  ["NEIGHBORHOOD", "Sin barrio"],
  ["ACCOUNT", "Sin cuenta", "Nadie entra a Koinonía con esa ficha."],
  ["REVIEW", "Sin revisar", "La persona tiene cuenta y no ha visto su ficha."],
]

export function IndicatorsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Cifras"
        description="La comunidad en números y sin nombres."
      />
      <OfficeOnly>
        <div className="space-y-12">
          <Figures />
          <ServiceFigures />
        </div>
      </OfficeOnly>
    </div>
  )
}

function Figures() {
  const { data, error, refetch } = useIndicators()
  if (data) return <Found figures={data} />
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  return (
    <div role="status" className="grid gap-8 lg:grid-cols-2">
      <span className="sr-only">Cargando</span>
      <div className="h-64 rounded-panel bg-muted motion-safe:animate-pulse" />
      <div className="h-64 rounded-panel bg-muted motion-safe:animate-pulse" />
    </div>
  )
}

function Found({ figures }: { figures: Indicators }) {
  const { minimum, lastImport, at } = figures
  const people: FigureRow[] = [
    ...memberships.map((each) => ({
      label: membershipLabels[each],
      figure: figures.membership[each],
    })),
    { label: "Todas las fichas", figure: figures.people },
  ]
  return (
    <div className="space-y-8">
      <p className="max-w-prose text-muted-foreground">
        Cuando son menos de {minimum} personas no se dice el número, para que
        nadie adivine quiénes son. A veces se oculta también otra cifra, porque
        con una resta se descubriría la primera. Los roles sí se cuentan
        completos, porque ya se ven en «Personas y roles».
      </p>
      <div className="grid gap-8 lg:grid-cols-2">
        <Block
          title="Membresía"
          more={{ to: "/administracion/fichas", label: "Ver las fichas" }}
        >
          <FigureList rows={people} />
        </Block>
        <Block title="Lo que falta en las fichas">
          <FigureList
            rows={missing.map(([each, label, meaning]) => ({
              label,
              meaning,
              figure: figures.missing[each],
            }))}
          />
        </Block>
        <Block title="Bautismo">
          <FigureList
            rows={baptisms.map((each) => ({
              label: baptismLabels[each],
              figure: figures.baptism[each],
            }))}
          />
        </Block>
        <Block
          title="Roles"
          more={{
            to: "/administracion/roles",
            label: "Ver personas y roles",
          }}
        >
          <FigureList
            rows={[
              {
                label: "Con algún rol",
                meaning: "Personas con cuenta que sirven en algo.",
                figure: figures.roles.with,
              },
              {
                label: "Sin ningún rol",
                meaning: "Las demás personas con cuenta, tengan o no ficha.",
                figure: figures.roles.without,
              },
            ]}
          />
        </Block>
        <Block title="Personas en cada rol">
          <FigureList
            rows={roles.map((each) => ({
              label: roleLabels[each],
              figure: figures.roles.byRole[each],
            }))}
          />
          <p className="text-muted-foreground">
            Quien tiene dos roles cuenta en los dos.
          </p>
        </Block>
        <Block
          title="Última importación"
          more={{
            to: "/administracion/importar",
            label: "Ver las importaciones",
          }}
        >
          {lastImport ? (
            <>
              <FigureList
                rows={[
                  { label: "Nuevas", figure: lastImport.totals.created },
                  { label: "Actualizadas", figure: lastImport.totals.updated },
                  { label: "Sin cambios", figure: lastImport.totals.skipped },
                  { label: "Con errores", figure: lastImport.totals.rejected },
                ]}
              />
              <p className="text-muted-foreground">
                Terminó el {formatDate(dayOf(lastImport.finishedAt))}.
              </p>
            </>
          ) : (
            <p className="panel px-5 py-6 text-muted-foreground">
              Todavía no hay importaciones.
            </p>
          )}
        </Block>
      </div>
      <p className="text-muted-foreground">
        Contado el {formatDate(dayOf(at))}, {formatTime(at)}
      </p>
    </div>
  )
}
