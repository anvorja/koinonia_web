import type { Coverage } from "@/features/territory/api/territory"
import { countOf, waiting } from "@/features/territory/labels"

export function CoverageItem({ area }: { area: Coverage }) {
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
      <div className="min-w-0">
        <p className="font-medium">
          {area.name}
          {area.comuna && !area.name.includes("(") && (
            <span className="font-normal text-muted-foreground">
              , comuna {Number(area.comuna)}
            </span>
          )}
        </p>
        <p className="text-muted-foreground">
          {area.groups === 0
            ? "Sin grupos"
            : `${countOf(area.groups, "grupo")} con ${countOf(area.free, "cupo")}`}
          . {countOf(area.near, "cupo")} en barrios vecinos.
        </p>
      </div>
      <p
        className={
          area.interested === null
            ? "text-muted-foreground"
            : "font-semibold tabular-nums"
        }
      >
        {waiting(area.interested)}
      </p>
    </li>
  )
}
