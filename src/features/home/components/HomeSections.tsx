import { ChevronRight } from "lucide-react"
import { Link } from "react-router"
import { useSideItems } from "@/app/useMainItems"

/** Every section, in the same groups as the side menu: on a phone this is the way to them. */
export function HomeSections() {
  const { daily, groups } = useSideItems()
  const everyDay = daily.filter(({ hint }) => hint)
  return (
    <div className="grid items-start gap-x-10 gap-y-10 lg:grid-cols-2">
      {[{ label: "Todos los días", sections: everyDay }, ...groups]
        .filter(({ sections }) => sections.length > 0)
        .map(({ label, sections }) => (
          <section key={label} className="min-w-0 space-y-3">
            <h2 className="text-xl font-semibold">{label}</h2>
            <ul className="divide-y panel px-5">
              {sections.map((place) => (
                <li key={place.to}>
                  <Link
                    to={place.to}
                    className="group flex min-h-16 items-center gap-4 rounded-lg py-3.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <place.Icon
                      aria-hidden
                      className="size-5 shrink-0 text-muted-foreground group-hover:text-link"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{place.label}</span>
                      <span className="block text-muted-foreground">
                        {place.hint}
                      </span>
                    </span>
                    <ChevronRight
                      aria-hidden
                      className="size-4.5 shrink-0 text-muted-foreground"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
    </div>
  )
}
