import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { ChurchEditorOnly } from "@/features/publishing/components/ChurchEditorOnly"
import { ChurchTexts } from "@/features/publishing/components/ChurchTexts"
import { Closures } from "@/features/publishing/components/Closures"
import { OfficeHoursForm } from "@/features/publishing/components/OfficeHoursForm"
import { useManagedChurch } from "@/features/publishing/hooks/usePublishing"

export function ManageChurchPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Datos de la iglesia"
        description="Lo que guardas aquí se publica al momento en la web, en la app y en el asistente. Queda guardado quién hizo cada cambio."
      />
      <ChurchEditorOnly>
        <Sections />
      </ChurchEditorOnly>
    </div>
  )
}

function Sections() {
  const { data, error, refetch } = useManagedChurch()
  if (!data)
    return error ? (
      <ErrorNotice error={error} onRetry={() => void refetch()} />
    ) : (
      <p role="status">Cargando…</p>
    )
  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Días sin atención</h2>
        <p className="max-w-prose">
          Avisa aquí si la secretaría no atiende un día, una semana o por
          vacaciones. El aviso se quita solo cuando pasan las fechas.
        </p>
        <Closures closures={data.closures} />
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Horario de la secretaría</h2>
        <p className="max-w-prose">
          Marca los días en que se atiende y escribe las horas de una semana
          normal.
        </p>
        <OfficeHoursForm saved={data.hours} />
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">
          Lo que la iglesia dice de sí misma
        </h2>
        <ChurchTexts texts={data.texts} />
      </section>
    </div>
  )
}
