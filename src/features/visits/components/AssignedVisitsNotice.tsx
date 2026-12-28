import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import { useAssignedVisits } from "@/features/visits/hooks/useVisits"
import { useAuth } from "@/hooks/useAuth"

/** On the home page, only for who has someone to visit. */
export function AssignedVisitsNotice() {
  const { account } = useAuth()
  const { data } = useAssignedVisits((account?.roles.length ?? 0) > 0)
  if (!data?.length) return null
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-panel bg-secondary p-6">
      <h2 className="text-xl font-semibold">
        {data.length === 1
          ? "Una persona espera tu visita"
          : `${data.length} personas esperan tu visita`}
      </h2>
      <Link to="/perfil/visitas" className={cn(buttonVariants())}>
        Ver las visitas
      </Link>
    </section>
  )
}
