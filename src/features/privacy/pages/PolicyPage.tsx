import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { usePolicy } from "@/features/privacy/hooks/usePrivacy"
import { dayOf, formatDate } from "@/lib/dates"

/** Public, so anyone can read it before creating an account. */
export function PolicyPage() {
  const { data: policy, error, refetch } = usePolicy()
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!policy) return <p role="status">Cargando…</p>
  return (
    <article className="space-y-6">
      <PageHeader
        title={policy.title}
        description={`Versión ${policy.version}, publicada el ${formatDate(dayOf(policy.publishedAt))}.`}
      />
      {/* Each section is a title in its first line and the text below. It is
          long and legal, so it is smaller than the rest. */}
      {policy.body.split(/\n{2,}/).map((section) => {
        const [title, ...text] = section.split("\n")
        return (
          <section key={title} className="max-w-xl space-y-1">
            <h2 className="text-sm font-semibold">{title}</h2>
            <p className="text-[0.8125rem] leading-relaxed whitespace-pre-line">
              {text.join("\n")}
            </p>
          </section>
        )
      })}
    </article>
  )
}
