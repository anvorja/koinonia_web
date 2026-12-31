import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { EraseDue } from "@/features/retention/components/EraseDue"
import { useReview } from "@/features/retention/hooks/useRetention"
import { formatDay } from "@/lib/dates"

export function RetentionPage() {
  const { data, error, refetch } = useReview()
  return (
    <div className="space-y-10">
      <PageHeader
        title="Datos por borrar"
        description="Lo que ya cumplió el tiempo que la iglesia lo guarda. Nada se borra hasta que lo confirmes. Aquí solo ves cantidades, nunca nombres."
      />
      <QueryState query={{ data: data?.due, error, refetch }} empty="">
        {(items) => (
          <ul className="max-w-4xl divide-y panel px-5">
            {items.map((due) => (
              <li
                key={due.kind}
                className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <h2 className="font-semibold">{due.title}</h2>
                  <p className="text-muted-foreground">
                    Se guardan {due.period}.
                  </p>
                </div>
                {due.amount > 0 ? (
                  <div className="flex shrink-0 items-center gap-5">
                    <p className="font-semibold tabular-nums">
                      {due.amount} por borrar
                    </p>
                    <EraseDue due={due} />
                  </div>
                ) : (
                  <p className="shrink-0 text-muted-foreground">
                    Nada por borrar
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </QueryState>
      {data && data.done.length > 0 && (
        <section className="max-w-4xl space-y-4">
          <h2 className="text-xl font-semibold">Lo que ya se borró</h2>
          <ul className="divide-y panel px-5">
            {data.done.map((each) => (
              <li key={each.at + each.title} className="py-4">
                <p className="font-medium">
                  {each.title}: {each.amount}
                </p>
                <p className="text-muted-foreground">{formatDay(each.at)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
