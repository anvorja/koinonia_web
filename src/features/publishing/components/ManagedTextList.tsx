import { ArrowUp, ChevronRight } from "lucide-react"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { sortTexts } from "@/features/publishing/api/welcome"
import type { ManagedText } from "@/features/publishing/api/welcome"
import { useTextChange } from "@/features/publishing/hooks/usePublishing"
import { useAuth } from "@/hooks/useAuth"

const statusOf = ({ visible, draft }: ManagedText) =>
  visible
    ? draft
      ? "Publicado, con cambios por aprobar"
      : "Publicado"
    : "Por aprobar, nadie más lo ve"

export function ManagedTextList({ texts }: { texts: ManagedText[] }) {
  const { account } = useAuth()
  const sort = useTextChange(sortTexts)
  const order = texts.filter(({ visible }) => visible).map(({ slug }) => slug)
  const raise = (slug: string) => {
    const place = order.indexOf(slug)
    sort.mutate(
      order.with(place - 1, order[place]).with(place, order[place - 1])
    )
  }
  return (
    <div className="space-y-4">
      <ul className="divide-y rounded-2xl bg-card px-5">
        {texts.map((text) => {
          const { title, summary } = (text.draft ?? text.approved)!
          return (
            <li key={text.slug} className="flex items-center gap-2">
              <Link
                to={`/administracion/primeros-pasos/${text.slug}`}
                className="flex min-h-16 min-w-0 flex-1 items-center gap-4 rounded-lg py-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-lg leading-snug font-semibold break-words">
                    {title}
                  </span>
                  <span className="block break-words">{summary}</span>
                  <span className="block text-muted-foreground">
                    {statusOf(text)}
                  </span>
                </span>
                <ChevronRight aria-hidden className="size-5 shrink-0" />
              </Link>
              {account?.approvesWelcome && order.indexOf(text.slug) > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Subir ${title}`}
                  title="Subir"
                  disabled={sort.isPending}
                  onClick={() => raise(text.slug)}
                >
                  <ArrowUp aria-hidden />
                </Button>
              )}
            </li>
          )
        })}
      </ul>
      <FormResult error={sort.error} />
    </div>
  )
}
