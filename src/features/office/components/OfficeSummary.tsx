import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import { useOfficeWork } from "@/features/office/hooks/useOfficeWork"
import { officeSections } from "@/features/office/sections"

/** On the home page of who serves in the office. */
export function OfficeSummary() {
  const work = useOfficeWork()
  const waiting = officeSections.filter(({ to }) => work[to] > 0)
  return (
    <section className="space-y-4 rounded-2xl bg-card p-6">
      <h2 className="text-xl font-semibold">Pendientes de la iglesia</h2>
      {waiting.length > 0 ? (
        <ul className="divide-y">
          {waiting.map(({ to, label }) => (
            <li key={to}>
              <Link
                to={to}
                className="flex min-h-12 items-center justify-between gap-4 rounded-lg underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {label}
                <span className="font-bold tabular-nums">{work[to]}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">Todo está al día.</p>
      )}
      <Link
        to="/administracion"
        className={cn(buttonVariants({ variant: "secondary" }))}
      >
        Abrir el panel
      </Link>
    </section>
  )
}
