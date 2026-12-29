import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import {
  useEmergencies,
  useEmergencyTasks,
} from "@/features/emergency/hooks/useEmergency"
import { useAuth } from "@/hooks/useAuth"

/** On the home page, only while there is one. */
export function EmergencyNotice() {
  const { account } = useAuth()
  const allowed = account?.communityAccess === true
  const { data } = useEmergencies(allowed)
  const open = data?.open ?? []
  const tasks = useEmergencyTasks(allowed && open.length > 0)
  const [first] = open
  if (!first) return null
  return (
    <section
      role="alert"
      className="flex flex-wrap items-center justify-between gap-4 rounded-panel border-2 border-destructive p-6"
    >
      <div className="min-w-0 space-y-1">
        <h2 className="text-xl font-semibold break-words">
          Emergencia: {open.map(({ title }) => title).join("; ")}
        </h2>
        <p>
          {tasks.data?.length
            ? "Te necesitan para ayudar a alguien."
            : first.answer
              ? "Mira las novedades."
              : "Cuéntanos si estás bien."}{" "}
          Si hay peligro, llama al 123.
        </p>
      </div>
      <Link to="/emergencias" className={cn(buttonVariants())}>
        Abrir Emergencias
      </Link>
    </section>
  )
}
