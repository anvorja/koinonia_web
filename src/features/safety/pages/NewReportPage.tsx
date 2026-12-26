import { useSearchParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { useLeaveWith } from "@/features/publishing/hooks/useDoneNotice"
import { EmergencyLines } from "@/features/safety/components/EmergencyLines"
import { ReportForm } from "@/features/safety/components/ReportForm"
import { useCommunityPerson } from "@/features/safety/hooks/useSafety"

export function NewReportPage() {
  const id = useSearchParams()[0].get("persona")
  const person = useCommunityPerson(id)
  const leave = useLeaveWith("/perfil/seguridad")
  return (
    <div className="space-y-8">
      <PageHeader
        title="Hacer una denuncia"
        description="La lee el equipo de la iglesia que cuida a la comunidad."
      />
      <EmergencyLines />
      {person.isLoading ? (
        <p role="status">Cargando…</p>
      ) : (
        <ReportForm
          about={
            person.data
              ? {
                  accountId: person.data.accountId,
                  name: person.data.displayName ?? "Sin nombre",
                }
              : null
          }
          onCancel={() => leave()}
          onDone={() =>
            leave("La recibimos. Aquí verás en qué va y la respuesta.")
          }
        />
      )}
    </div>
  )
}
