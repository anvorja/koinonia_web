import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import { CreateScopeForm } from "@/features/scopes/components/CreateScopeForm"
import { ScopeItem } from "@/features/scopes/components/ScopeItem"
import { useScopes } from "@/features/scopes/hooks/useScopes"
import { useAuth } from "@/hooks/useAuth"
import { managedKinds, scopeKinds } from "@/lib/scopes"
import type { ScopeKind } from "@/lib/scopes"

export function ScopesPage() {
  const { account } = useAuth()
  const kinds = managedKinds(account?.grantableRoles ?? [])
  return (
    <div className="space-y-10">
      <PageHeader
        title="Grupos, ministerios y sectores"
        description={
          kinds.length > 0
            ? "Créalos aquí y elige quién los lidera en «Personas y roles»."
            : undefined
        }
      />
      {kinds.length > 0 ? (
        <Scopes kinds={kinds} />
      ) : account?.secondFactorNeeded ? (
        <SecondFactorNotice />
      ) : (
        <p className="max-w-prose">
          Tu cuenta no puede administrarlos. Si crees que debería, habla con la
          iglesia.
        </p>
      )}
    </div>
  )
}

function Scopes({ kinds }: { kinds: ScopeKind[] }) {
  const scopes = useScopes()
  return (
    <div className="grid items-start gap-10 xl:grid-cols-[24rem_minmax(0,1fr)]">
      <section className="space-y-4 lg:rounded-2xl lg:bg-card lg:p-8">
        <h2 className="text-xl font-semibold">Crear</h2>
        <CreateScopeForm kinds={kinds} />
      </section>
      <div className="space-y-10">
        <QueryState
          query={scopes}
          empty="Todavía no hay grupos, ministerios ni sectores."
        >
          {(items) =>
            kinds.map((kind) => {
              const ofKind = items.filter((scope) => scope.kind === kind)
              return (
                ofKind.length > 0 && (
                  <section key={kind} className="space-y-4">
                    <h2 className="text-xl font-semibold">
                      {scopeKinds[kind].many}
                    </h2>
                    <ul className="divide-y rounded-2xl bg-card px-5">
                      {ofKind.map((scope) => (
                        <ScopeItem key={scope.id} scope={scope} />
                      ))}
                    </ul>
                  </section>
                )
              )
            })
          }
        </QueryState>
      </div>
    </div>
  )
}
