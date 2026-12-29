import { cn } from "@/lib/utils"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { buttonVariants } from "@/components/ui/button"
import { WantedList } from "@/features/sharing/components/WantedList"
import { useWanted } from "@/features/sharing/hooks/useStore"
import { useAuth } from "@/hooks/useAuth"

/** Public. */
export function WantedPage() {
  const wanted = useWanted()
  const { account } = useAuth()
  return (
    <div className="space-y-10">
      <PageHeader
        title="Qué se necesita hoy"
        description="Lo que recibimos lo entregamos a personas de la iglesia y a instituciones públicas que lo reparten."
      />
      <QueryState
        query={wanted}
        empty="Por ahora la iglesia no pide nada en especial."
      >
        {(items) => <WantedList wanted={items} />}
      </QueryState>
      <section className="max-w-prose space-y-4">
        <h2 className="text-xl font-semibold">Cómo ayudar</h2>
        <p>
          Lleva tu donación a la iglesia. No necesitas tener cuenta. No
          recibimos dinero, alcohol, comida abierta ni nada vencido.
        </p>
        {account?.communityAccess && (
          <Link
            to="/donaciones"
            className={cn(buttonVariants({ variant: "go" }))}
          >
            Avisar qué voy a traer
          </Link>
        )}
      </section>
    </div>
  )
}
