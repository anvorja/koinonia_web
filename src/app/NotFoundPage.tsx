import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { buttonVariants } from "@/components/ui/button"

export function NotFoundPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="No encontramos esta página"
        description="Puede que el enlace haya cambiado."
      />
      <Link to="/" className={buttonVariants()}>
        Ir al inicio
      </Link>
    </div>
  )
}
