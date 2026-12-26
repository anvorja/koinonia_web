import type { Figure } from "@/features/indicators/api/indicators"

export type FigureRow = {
  label: string
  /** What is counted, when the label is not enough. */
  meaning?: string
  figure: Figure
}

/** Figures in a column, so that they can be compared. */
export function FigureList({ rows }: { rows: FigureRow[] }) {
  return (
    <dl className="divide-y rounded-2xl bg-card px-5">
      {rows.map(({ label, meaning, figure }) => (
        <div
          key={label}
          className="flex items-baseline justify-between gap-6 py-3"
        >
          <dt className="min-w-0">
            {label}
            {meaning && (
              <span className="block text-sm text-muted-foreground">
                {meaning}
              </span>
            )}
          </dt>
          <dd
            className={
              figure === null
                ? "shrink-0 text-muted-foreground"
                : "shrink-0 font-semibold tabular-nums"
            }
          >
            {figure ?? "Oculta"}
          </dd>
        </div>
      ))}
    </dl>
  )
}
