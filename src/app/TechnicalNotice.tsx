import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"

const places = [
  { to: "/himnario", label: "Himnario" },
  { to: "/oracion", label: "Oración" },
  { to: "/comunidad/cerca", label: "Cerca de Ti" },
  { to: "/administracion", label: "Administración" },
]

/** The server lets this account look and correct, never take part; here it says so. */
export function TechnicalNotice() {
  return (
    <section className="max-w-prose space-y-4 rounded-panel bg-secondary p-6">
      <h2 className="text-xl font-semibold">
        Cuidas la comunidad sin participar
      </h2>
      <p>
        Con esta cuenta ves lo que se publica y quitas lo que no debería estar.
        No apareces ante los demás ni te pide dónde vives. Para participar,
        ingresa con tu cuenta personal.
      </p>
      <div className="flex flex-wrap gap-3">
        {places.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            {label}
          </Link>
        ))}
      </div>
    </section>
  )
}
