import type { OfficialRecord } from "@/features/people/api/people"
import { recordRows } from "@/features/people/labels"

export function RecordFacts({ record }: { record: OfficialRecord }) {
  return (
    <dl className="grid max-w-2xl gap-x-8 gap-y-4 sm:grid-cols-2">
      {recordRows(record).map(([name, value]) => (
        <div key={name}>
          <dt className="text-muted-foreground">{name}</dt>
          <dd className="font-medium break-words">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
