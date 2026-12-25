import { useParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { OfficeOnly } from "@/features/records/components/OfficeOnly"
import { Decision } from "@/features/verification/components/Decision"
import { useReview } from "@/features/verification/hooks/useDeclarations"
import { declaredRows } from "@/features/verification/labels"
import { dayOf, formatDate } from "@/lib/dates"

export function ReviewPage() {
  const { id = "" } = useParams()
  return (
    <OfficeOnly>
      <ReviewOf key={id} accountId={id} />
    </OfficeOnly>
  )
}

function ReviewOf({ accountId }: { accountId: string }) {
  const { data: review, error, refetch } = useReview(accountId)
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!review) return <p role="status">Cargando…</p>
  const { declaration } = review
  return (
    <div className="space-y-8">
      <PageHeader
        title={declaration.legalName}
        description={`Código ${review.code}. Envió sus datos el ${formatDate(dayOf(declaration.sentAt))}.`}
      />
      {review.withdrawn && (
        <p className="max-w-prose rounded-2xl bg-secondary p-6 font-medium">
          La iglesia ya le retiró la verificación a esta cuenta. Revisa por qué
          antes de aceptar.
        </p>
      )}
      <div className="grid items-start gap-10 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <section className="space-y-4 rounded-2xl bg-card p-6">
          <h2 className="text-xl font-semibold">Lo que declaró</h2>
          <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            {declaredRows(declaration).map(([name, value]) => (
              <div key={name}>
                <dt className="text-muted-foreground">{name}</dt>
                <dd className="font-medium break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-muted-foreground">
            Nadie ha verificado estos datos.
          </p>
        </section>
        {review.self ? (
          <p>Es tu propia solicitud: la debe responder otra persona.</p>
        ) : (
          <Decision accountId={accountId} review={review} />
        )}
      </div>
    </div>
  )
}
