import { useState } from "react"
import type {
  AssistantPanel,
  SpendDay,
} from "@/features/assistant/api/assistant"
import { formatDate, today } from "@/lib/dates"
import { count, dollars } from "@/features/assistant/numbers"

const tokensOf = (day: SpendDay) => day.read + day.written
const sum = (days: SpendDay[], value: (day: SpendDay) => number) =>
  days.reduce((total, day) => total + value(day), 0)

/** What each model used this month, day by day. */
export function ModelSpend({ panel }: { panel: AssistantPanel }) {
  const month = today().slice(0, 7)
  const days = panel.days.filter((each) => each.day.startsWith(month))
  return (
    <>
      {panel.options.map((each) => (
        <ModelCard
          key={each.model}
          title={each.title}
          month={month}
          days={days.filter((day) => day.model === each.model)}
        />
      ))}
    </>
  )
}

function ModelCard({
  title,
  month,
  days,
}: {
  title: string
  month: string
  days: SpendDay[]
}) {
  return (
    <section className="space-y-5 panel px-5 py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-medium">{title}</h3>
        {days.length > 0 && (
          <p className="font-semibold tabular-nums">
            {dollars.format(sum(days, (day) => day.cost))}
          </p>
        )}
      </div>
      {days.length === 0 ? (
        <p className="text-muted-foreground">Sin preguntas este mes.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          <Bars
            name="Preguntas"
            title={title}
            month={month}
            days={days}
            value={(day) => day.questions}
          />
          <Bars
            name="Tokens"
            title={title}
            month={month}
            days={days}
            value={tokensOf}
            note={`${count.format(sum(days, (day) => day.read))} leídos y ${count.format(sum(days, (day) => day.written))} escritos`}
          />
        </div>
      )}
    </section>
  )
}

/** One bar for each day of the month. The table of days below has the same numbers. */
function Bars({
  name,
  title,
  month,
  days,
  value,
  note,
}: {
  name: string
  title: string
  month: string
  days: SpendDay[]
  value: (day: SpendDay) => number
  note?: string
}) {
  const [shown, setShown] = useState<number | null>(null)
  const [year, number] = month.split("-").map(Number)
  const length = new Date(Date.UTC(year, number, 0)).getUTCDate()
  const values = Array.from({ length }, (_, index) => {
    const key = `${month}-${String(index + 1).padStart(2, "0")}`
    return sum(
      days.filter((each) => each.day === key),
      value
    )
  })
  const most = Math.max(...values, 1)
  const total = count.format(values.reduce((all, each) => all + each, 0))
  return (
    <figure className="min-w-0 space-y-2">
      <figcaption>
        <span className="block text-sm text-muted-foreground">{name}</span>
        <span className="text-xl font-semibold tabular-nums">{total}</span>
      </figcaption>
      <div
        role="img"
        aria-label={`${name} de ${title} por día: ${total} este mes, ${count.format(most)} en el día de más uso.`}
        className="flex h-24 items-end border-b"
        onPointerLeave={() => setShown(null)}
      >
        {values.map((each, index) => (
          // The whole column answers to the pointer, because a bar may be tiny.
          <div
            key={index}
            onPointerEnter={() => setShown(index)}
            onPointerDown={() => setShown(index)}
            className="flex h-full flex-1 items-end px-px hover:bg-muted"
          >
            {each > 0 && (
              <div
                style={{ height: `${(each / most) * 100}%` }}
                className="mx-auto min-h-0.5 w-full max-w-4 rounded-t-sm bg-primary"
              />
            )}
          </div>
        ))}
      </div>
      <p className="flex min-h-5 justify-between gap-4 text-sm text-muted-foreground tabular-nums">
        {shown === null ? (
          <>
            <span>1</span>
            <span>{length}</span>
          </>
        ) : (
          <span>
            {formatDate(`${month}-${String(shown + 1).padStart(2, "0")}`)}:{" "}
            {count.format(values[shown])}
          </span>
        )}
      </p>
      {note && <p className="text-sm text-muted-foreground">{note}</p>}
    </figure>
  )
}
