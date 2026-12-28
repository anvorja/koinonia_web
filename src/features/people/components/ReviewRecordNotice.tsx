import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import { useOwnData } from "@/features/people/hooks/usePeopleData"

/** For someone the church registered, until they look at their data once. */
export function ReviewRecordNotice() {
  const official = useOwnData().data?.official
  if (!official || official.reviewed) return null
  return (
    <section className="max-w-prose space-y-4 rounded-panel bg-secondary p-6">
      <h2 className="text-xl font-semibold">Revisa tus datos</h2>
      <p>
        La iglesia ya registró algunos. Mira si están bien y decide qué quieres
        cambiar.
      </p>
      <Link to="/perfil/datos" className={cn(buttonVariants())}>
        Revisar mis datos
      </Link>
    </section>
  )
}
