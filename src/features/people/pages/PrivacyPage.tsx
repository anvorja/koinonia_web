import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { CommunityPreview } from "@/features/people/components/CommunityPreview"
import { useOwnData } from "@/features/people/hooks/usePeopleData"
import type { Choice } from "@/features/privacy/api/privacy"
import { ConsentChoice } from "@/features/privacy/components/ConsentChoice"
import { DecisionHistory } from "@/features/privacy/components/DecisionHistory"
import { PolicyLink } from "@/features/privacy/components/PolicyLink"
import { usePrivacy } from "@/features/privacy/hooks/usePrivacy"

const audiences: { audience: Choice["audience"]; title: string }[] = [
  { audience: "CHURCH_OFFICE", title: "Con la iglesia" },
  { audience: "COMMUNITY", title: "Con la comunidad" },
]

export function PrivacyPage() {
  const { data: privacy, error, refetch } = usePrivacy()
  const own = useOwnData()
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!privacy) return <p role="status">Cargando…</p>
  return (
    <div className="space-y-12">
      <PageHeader
        title="Privacidad"
        description="Todo empieza apagado. Puedes usar la aplicación sin activar nada y cambiar de opinión cuando quieras."
      />
      {privacy.policyVersion ? (
        <PolicyLink>Leer la política de datos</PolicyLink>
      ) : (
        <p className="max-w-prose">
          Todavía no puedes activar estos permisos: la iglesia no ha publicado
          su política de datos.
        </p>
      )}
      <div className="grid items-start gap-12 xl:grid-cols-2 xl:gap-x-16">
        {audiences.map(({ audience, title }) => (
          <section key={audience} className="space-y-4">
            <h2 className="text-xl font-semibold">{title}</h2>
            <ul className="max-w-2xl divide-y rounded-2xl bg-card px-5">
              {privacy.choices
                .filter((choice) => choice.audience === audience)
                .map((choice) => (
                  <ConsentChoice
                    key={choice.purpose}
                    privacy={privacy}
                    choice={choice}
                  />
                ))}
            </ul>
          </section>
        ))}
      </div>
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Así te ve la comunidad</h2>
        {own.data && <CommunityPreview data={own.data} />}
        {own.error && (
          <ErrorNotice error={own.error} onRetry={() => void own.refetch()} />
        )}
      </section>
      <DecisionHistory history={privacy.history} />
    </div>
  )
}
