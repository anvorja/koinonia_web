import type { Comuna } from "@/features/territory/api/territory"
import { comunaName, countOf } from "@/features/territory/labels"

/** @param most people in the comuna that has more, whose bar is the longest */
export function ComunaItem({ comuna, most }: { comuna: Comuna; most: number }) {
  const { code, people, groups, free } = comuna
  return (
    <li className="space-y-2 py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <p className="font-medium">{comunaName(code)}</p>
        <p
          className={
            !people ? "text-muted-foreground" : "font-semibold tabular-nums"
          }
        >
          {people === null
            ? "Menos de 5 personas"
            : people === 0
              ? "Nadie todavía"
              : `${people} personas`}
        </p>
      </div>
      {people !== null && people > 0 && (
        <div
          aria-hidden
          className="h-2 rounded-r-sm bg-success-foreground"
          style={{ width: `${(people / most) * 100}%` }}
        />
      )}
      <p className="text-muted-foreground">
        {groups === 0
          ? "Sin grupos que reciban personas."
          : `${countOf(groups, "grupo")}${free === 0 ? ", sin cupos libres" : ` con ${countOf(free, "cupo")}`}.`}
      </p>
    </li>
  )
}
