import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"

export function ReportLink({ id, name }: { id: string; name: string }) {
  return (
    <Link
      to={`/perfil/seguridad/denunciar?persona=${id}`}
      aria-label={`Denunciar a ${name}`}
      className={cn(buttonVariants({ variant: "ghost" }))}
    >
      Denunciar
    </Link>
  )
}
