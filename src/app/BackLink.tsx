import { ArrowLeft } from "lucide-react"
import { Link } from "react-router"
import { useWayBack } from "@/hooks/useWayBack"
import { cn } from "@/lib/utils"

/** To where the person was or, if they opened the address, one level up. */
export function BackLink() {
  const back = useWayBack()
  if (!back) return null
  return (
    <Link
      to={back.to}
      onClick={back.onClick}
      className={cn(
        "mb-4 -ml-3 inline-flex min-h-12 items-center gap-2 rounded-control px-3 font-medium text-link outline-none select-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 desk:min-h-8",
        back.inSideBar && "lg:hidden"
      )}
    >
      <ArrowLeft aria-hidden className="size-5" />
      Volver
    </Link>
  )
}
