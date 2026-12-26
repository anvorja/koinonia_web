import { ChevronDown } from "lucide-react"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { useManual } from "@/features/manual/hooks/useManual"

/** As small as the data policy: both are long texts to consult. */
export function ManualPage() {
  const { data: chapters, error, refetch } = useManual()
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!chapters) return <p role="status">Cargando…</p>
  return (
    <article className="space-y-8">
      <PageHeader
        title="Manual de usuario"
        description="Lo que puedes hacer con tu cuenta. Abre el tema que necesites."
      />
      <div className="max-w-2xl divide-y rounded-2xl bg-card px-5">
        {chapters.map((chapter) => (
          <details key={chapter.title} className="group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
              <h2 className="text-sm font-semibold">{chapter.title}</h2>
              <ChevronDown
                aria-hidden
                className="size-5 shrink-0 text-muted-foreground group-open:rotate-180"
              />
            </summary>
            <div className="space-y-4 pb-5">
              {chapter.topics.map((topic) => (
                <section key={topic.title} className="max-w-xl space-y-1">
                  <h3 className="text-[0.8125rem] font-semibold">
                    {topic.title}
                  </h3>
                  <p className="text-[0.8125rem] leading-relaxed whitespace-pre-line">
                    {topic.text}
                  </p>
                </section>
              ))}
            </div>
          </details>
        ))}
      </div>
    </article>
  )
}
