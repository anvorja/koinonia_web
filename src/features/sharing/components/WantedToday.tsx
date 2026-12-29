import { cn } from "@/lib/utils"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import { WantedItem } from "@/features/sharing/components/WantedList"
import { useWanted } from "@/features/sharing/hooks/useStore"
import { levelList } from "@/features/sharing/storeLabels"

const shown = 4

/** On the start pages, only when the church asks for something. */
export function WantedToday() {
  const { data } = useWanted()
  const missing = (data ?? [])
    .filter(({ level }) => level !== "ENOUGH")
    .sort((a, b) => levelList.indexOf(a.level) - levelList.indexOf(b.level))
  if (missing.length === 0) return null
  return (
    <section className="max-w-3xl space-y-6">
      <h2 className="text-2xl font-bold">Qué se necesita hoy</h2>
      <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {missing.slice(0, shown).map((each) => (
          <WantedItem key={each.category} wanted={each} />
        ))}
      </ul>
      <Link
        to="/se-necesita"
        className={cn(buttonVariants({ variant: "secondary" }))}
      >
        Cómo ayudar
      </Link>
    </section>
  )
}
