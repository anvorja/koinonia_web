import { Block } from "@/components/Block"
import { PageHeader } from "@/components/PageHeader"
import { DoneExports } from "@/features/exports/components/DoneExports"
import { ExportForm } from "@/features/exports/components/ExportForm"
import { OfficeOnly } from "@/features/records/components/OfficeOnly"

export function ExportPage() {
  return (
    <div className="space-y-10">
      <PageHeader
        title="Exportar a Excel"
        description="Para una tarea concreta que no se pueda hacer en Koinonía. Pide solo los datos que vas a usar. Quien descarga el archivo responde por él: no lo compartas por fuera de la iglesia y bórralo al terminar."
      />
      <OfficeOnly>
        <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_24rem]">
          <ExportForm />
          <Block title="Listas descargadas">
            <DoneExports />
          </Block>
        </div>
      </OfficeOnly>
    </div>
  )
}
