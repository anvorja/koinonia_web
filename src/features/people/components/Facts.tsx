export function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="overflow-hidden rounded-control border">
      {rows.map(([name, value]) => (
        <div
          key={name}
          className="gap-x-6 px-4 py-2.5 odd:bg-muted sm:grid sm:grid-cols-[minmax(9rem,1fr)_2fr]"
        >
          <dt className="text-muted-foreground">{name}</dt>
          <dd className="font-medium break-words whitespace-pre-line">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
