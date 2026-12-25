import { useParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { useScope } from "@/features/scopes/hooks/useScopes"
import { scopeKinds } from "@/lib/scopes"

/** What someone leads. The server decides who may see it. */
export function ResponsibilityPage() {
  const { id = "" } = useParams()
  const { data: scope, error, refetch } = useScope(id)
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!scope) return <p role="status">Cargando…</p>
  return (
    <div className="space-y-10">
      <PageHeader title={scope.name} description={scopeKinds[scope.kind].one} />
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Quién está a cargo</h2>
        {scope.leaders.length > 0 ? (
          <ul className="max-w-md divide-y rounded-2xl bg-card px-5">
            {scope.leaders.map(({ displayName, code }) => (
              <li key={code} className="py-4">
                <p className="font-medium break-words">
                  {displayName ?? "Sin nombre"}
                </p>
                <p className="text-muted-foreground">Código {code}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">Sin responsable</p>
        )}
      </section>
    </div>
  )
}
