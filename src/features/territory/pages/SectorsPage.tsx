import { useState } from "react"
import { cn } from "cn"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { Button, buttonVariants } from "@/components/ui/button"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import type { Sector } from "@/features/territory/api/territory"
import { SectorForm } from "@/features/territory/components/SectorForm"
import { useAreas, useSectors } from "@/features/territory/hooks/useTerritory"
import { countOf } from "@/features/territory/labels"
import { useAuth } from "@/hooks/useAuth"

export function SectorsPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Barrios de cada sector"
        description="Cada coordinador territorial ve solo las cifras de los barrios de su sector."
        actions={
          <Link
            to="/administracion/cobertura"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Dónde faltan grupos
          </Link>
        }
      />
      <RoleOnly
        allowed={account?.seesWholeCity}
        denied="Tu cuenta no organiza los sectores."
      >
        <Sectors />
      </RoleOnly>
    </div>
  )
}

function Sectors() {
  return (
    <QueryState
      query={useSectors()}
      empty={
        <>
          Todavía no hay sectores. Créalos en{" "}
          <Link to="/administracion/grupos" className="font-medium underline">
            Grupos, ministerios y sectores
          </Link>
          .
        </>
      }
    >
      {(sectors) => (
        <ul className="max-w-3xl divide-y panel px-5">
          {sectors.map((sector) => (
            <SectorItem key={sector.id} sector={sector} />
          ))}
        </ul>
      )}
    </QueryState>
  )
}

function SectorItem({ sector }: { sector: Sector }) {
  const [open, setOpen] = useState(false)
  const { data } = useAreas()
  return (
    <li className="space-y-5 py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">{sector.name}</h2>
          <p className="text-muted-foreground">
            {sector.areas.length === 0
              ? "Sin barrios"
              : countOf(sector.areas.length, "barrio")}
          </p>
        </div>
        {!open && (
          <Button
            variant="outline"
            disabled={!data}
            aria-label={`Elegir los barrios de ${sector.name}`}
            onClick={() => setOpen(true)}
          >
            Elegir barrios
          </Button>
        )}
      </div>
      {open && data && (
        <SectorForm
          sector={sector}
          areas={data.areas}
          onClose={() => setOpen(false)}
        />
      )}
    </li>
  )
}
