import { cn } from "cn"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { buttonVariants } from "@/components/ui/button"
import { NeedNotice } from "@/features/groups/components/NeedNotice"
import { OfferHomeForm } from "@/features/groups/components/OfferHomeForm"
import { OfferedHome } from "@/features/groups/components/OfferedHome"
import { useOwnHome } from "@/features/groups/hooks/useHomes"
import { CommunityOnly } from "@/features/talents/components/CommunityOnly"

export function OwnHomePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Ofrecer mi casa"
        description="Para reuniones de la iglesia. Es voluntario, y puedes pausarla o retirarla cuando quieras."
        actions={
          <Link
            to="/grupos"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Volver a los grupos
          </Link>
        }
      />
      <CommunityOnly>
        <Home />
      </CommunityOnly>
    </div>
  )
}

function Home() {
  const { data, error, refetch } = useOwnHome()
  if (error) return <ErrorNotice error={error} onRetry={refetch} />
  if (!data) return <p role="status">Cargando…</p>
  const { need, offer, area } = data
  return (
    <div className="space-y-8">
      {need && <NeedNotice need={need} />}
      {offer ? (
        <OfferedHome offer={offer} area={area} ready={!need} />
      ) : (
        !need && (
          <>
            <p className="max-w-prose">
              Un pastor revisa cada casa antes de usarla, y siempre te
              preguntamos antes de una reunión. Ahora no pedimos tu dirección:
              la escribes solo si aceptas recibir una, y la ven quienes van.
            </p>
            <OfferHomeForm offer={null} />
          </>
        )
      )}
    </div>
  )
}
