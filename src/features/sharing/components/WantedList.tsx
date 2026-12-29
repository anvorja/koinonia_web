import { cn } from "@/lib/utils"
import type { Wanted } from "@/features/sharing/api/store"
import { categories, levelList, levels } from "@/features/sharing/storeLabels"

/** The most urgent goes first. */
export function WantedList({ wanted }: { wanted: Wanted[] }) {
  return (
    <div className="max-w-3xl space-y-10">
      {levelList.map((level) => {
        const items = wanted.filter((each) => each.level === level)
        if (items.length === 0) return null
        return (
          <section key={level} className="space-y-4">
            <h2 className="text-xl font-semibold">{levels[level]}</h2>
            <ul
              className={cn(
                "grid gap-x-8 gap-y-5 panel p-5",
                items.length > 1 && "sm:grid-cols-2"
              )}
            >
              {items.map((each) => (
                <WantedItem key={each.category} wanted={each} />
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

export function WantedItem({ wanted: { category, note } }: { wanted: Wanted }) {
  const { label, Icon } = categories[category]
  return (
    <li className="flex gap-3">
      <span
        aria-hidden
        className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground"
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 self-center">
        <p className="font-semibold">{label}</p>
        {note && <p className="break-words text-muted-foreground">{note}</p>}
      </div>
    </li>
  )
}
