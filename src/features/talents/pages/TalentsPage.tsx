import { cn } from "cn"
import { Link, useSearchParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { WatchNotice } from "@/components/WatchNotice"
import { buttonVariants } from "@/components/ui/button"
import { CommunityOnly } from "@/features/talents/components/CommunityOnly"
import { FoundTalents } from "@/features/talents/components/FoundTalents"
import { TalentFilters } from "@/features/talents/components/TalentFilters"
import { useWatching } from "@/hooks/useWatching"

export function TalentsPage() {
  const [filters, setFilters] = useSearchParams()
  const watching = useWatching()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Talentos"
        description="Encuentra en la comunidad a quien sabe hacer lo que necesitas."
        actions={
          !watching && (
            <>
              <Link
                to="/comunidad/contactos"
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                Contactos
              </Link>
              <Link
                to="/perfil/talentos"
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                Tus talentos
              </Link>
            </>
          )
        }
      />
      <WatchNotice
        desk={{
          to: "/administracion/talentos",
          label: "Profesiones por comprobar",
        }}
      />
      <CommunityOnly>
        <TalentFilters
          key={filters.toString()}
          current={filters}
          onSearch={setFilters}
        />
        <FoundTalents filters={filters.toString()} />
        <p className="max-w-prose text-muted-foreground">
          Solo aparecen quienes deciden mostrarse. La iglesia no garantiza la
          calidad del trabajo: acuerden antes las condiciones y el pago.
        </p>
      </CommunityOnly>
    </div>
  )
}
