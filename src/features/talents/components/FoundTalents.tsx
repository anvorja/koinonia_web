import { Link } from "react-router"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import type { FoundTalent } from "@/features/talents/api/talents"
import { TalentFacts } from "@/features/talents/components/TalentFacts"
import { useTalentSearch } from "@/features/talents/hooks/useTalents"

export function FoundTalents({ filters }: { filters: string }) {
  const search = useTalentSearch(filters)
  if (search.error && !search.data) {
    return (
      <ErrorNotice error={search.error} onRetry={() => void search.refetch()} />
    )
  }
  if (!search.data) return <p role="status">Buscando…</p>
  const found = search.data.pages.flatMap((page) => page.found)
  return (
    <div className="space-y-5">
      {found.length > 0 ? (
        <ul className="grid gap-4 xl:grid-cols-2">
          {found.map((item) => (
            <Item key={item.talent.id} item={item} />
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl bg-card px-5 py-6 text-muted-foreground">
          {search.hasNextPage
            ? "Aún no encontramos a nadie. Puedes seguir buscando."
            : filters
              ? "No encontramos a nadie con esos filtros. Prueba con menos."
              : "Todavía nadie muestra sus talentos. Puedes ser la primera persona."}
        </p>
      )}
      {search.error && (
        <p role="alert" className="text-destructive">
          {search.error.message}
        </p>
      )}
      {search.hasNextPage && (
        <Button
          variant="outline"
          disabled={search.isFetchingNextPage}
          onClick={() => void search.fetchNextPage()}
        >
          {search.isFetchingNextPage ? "Buscando…" : "Ver más"}
        </Button>
      )}
    </div>
  )
}

function Item({ item }: { item: FoundTalent }) {
  const name = item.displayName ?? "Sin nombre"
  return (
    <li className="space-y-3 rounded-2xl bg-card p-5">
      <h2 className="text-lg font-semibold break-words">{item.talent.title}</h2>
      <TalentFacts talent={item.talent} />
      <Link
        to={`/comunidad/personas/${item.accountId}`}
        className="inline-flex min-h-12 items-center rounded-lg font-semibold break-words text-secondary-foreground underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {name}
        {item.neighborhood && `, barrio ${item.neighborhood}`}
      </Link>
    </li>
  )
}
