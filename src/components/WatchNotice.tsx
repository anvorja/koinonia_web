import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import { useWatching } from "@/hooks/useWatching"

/** For who runs the platform: what this page is for them, and where they change it. */
export function WatchNotice({
  desk,
  here = false,
}: {
  desk?: { to: string; label: string }
  /** They may take things down in this same page. */
  here?: boolean
}) {
  if (!useWatching()) return null
  return (
    <aside className="flex max-w-3xl flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-panel bg-secondary px-5 py-4">
      <p className="max-w-prose min-w-0 flex-1 basis-64">
        Ves lo mismo que la comunidad, sin participar.{" "}
        {desk
          ? "Para corregir algo, abre su sección de Administración."
          : here
            ? "Si algo no debería estar, quítalo y escribe el motivo."
            : "Si algo no debería estar, avísales a los pastores o a la secretaría."}
      </p>
      {desk && (
        <Link
          to={desk.to}
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          {desk.label}
        </Link>
      )}
    </aside>
  )
}
