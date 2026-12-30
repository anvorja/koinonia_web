import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import { useChurch } from "@/features/welcome/hooks/useChurch"

/** On the home page, only when the office does not attend today or will not in the next days. */
export function OfficeNotice() {
  const { data } = useChurch()
  const near = data?.office.closures.filter((closure) => closure.near) ?? []
  if (near.length === 0) return null
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-panel bg-secondary p-6">
      <div className="min-w-0 space-y-1">
        {near.map(({ text, reason }) => (
          <div key={text}>
            <h2 className="text-xl font-semibold">{text}</h2>
            {reason && <p className="break-words">{reason}</p>}
          </div>
        ))}
      </div>
      <Link
        to="/primeros-pasos"
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        Ver horario y contactos
      </Link>
    </section>
  )
}
