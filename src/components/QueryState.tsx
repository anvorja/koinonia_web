import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"

type Props<T> = {
  query: {
    data: T[] | undefined
    error: Error | null
    refetch: () => unknown
  }
  empty: ReactNode
  children: (items: T[]) => ReactNode
}

/** Loading, error and empty states shared by every list. */
export function QueryState<T>({ query, empty, children }: Props<T>) {
  if (query.data) {
    return query.data.length > 0 ? (
      children(query.data)
    ) : (
      <p className="rounded-2xl bg-card px-5 py-6 text-muted-foreground">
        {empty}
      </p>
    )
  }
  if (query.error) {
    return (
      <ErrorNotice error={query.error} onRetry={() => void query.refetch()} />
    )
  }
  return (
    <div role="status" className="space-y-6 py-4">
      <span className="sr-only">Cargando</span>
      {[0, 1, 2].map((row) => (
        <div key={row} className="space-y-2 motion-safe:animate-pulse">
          <div className="h-5 w-1/2 rounded-md bg-muted" />
          <div className="h-4 w-3/4 rounded-md bg-muted" />
        </div>
      ))}
    </div>
  )
}

export function ErrorNotice({
  error,
  onRetry,
}: {
  error: Error
  onRetry: () => void
}) {
  return (
    <div role="alert" className="space-y-4 py-6">
      <p className="max-w-prose">{error.message}</p>
      <Button variant="outline" onClick={onRetry}>
        Intentar de nuevo
      </Button>
    </div>
  )
}
