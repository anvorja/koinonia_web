import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { NotFoundPage } from "@/app/NotFoundPage"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { type Hymnal, hymnsOn, pageImage } from "@/features/hymnal/api/hymnal"
import { useHymnal } from "@/features/hymnal/hooks/useHymnal"
import { useDocumentTitle } from "@/hooks/useDocumentTitle"

export function HymnPage() {
  const { data: hymnal, error, refetch } = useHymnal()
  const page = Number(useParams().page)
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (hymnal === undefined) return <p role="status">Abriendo el himnario…</p>
  if (!hymnal || !Number.isInteger(page) || page < 1 || page > hymnal.pages)
    return <NotFoundPage />
  return <Reader hymnal={hymnal} page={page} />
}

function Reader({ hymnal, page }: { hymnal: Hymnal; page: number }) {
  const navigate = useNavigate()
  const [large, setLarge] = useState(false)
  const [failed, setFailed] = useState<number | null>(null)
  const hymns = hymnsOn(hymnal, page)
  const title = hymns.map((each) => `${each.number}. ${each.title}`).join(" / ")
  useDocumentTitle(title || "Himnario")

  useEffect(() => {
    const turn = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const next =
        page +
        (event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0)
      if (next !== page && next >= 1 && next <= hymnal.pages)
        void navigate(`/himnario/${next}`, { replace: true })
    }
    window.addEventListener("keydown", turn)
    return () => window.removeEventListener("keydown", turn)
  }, [hymnal.pages, navigate, page])

  // The next one is ready before it is asked for.
  useEffect(() => {
    if (page < hymnal.pages) new Image().src = pageImage(hymnal, page + 1)
  }, [hymnal, page])

  const go = (to: number) => void navigate(`/himnario/${to}`, { replace: true })
  return (
    <article className="space-y-4">
      <Link
        to="/himnario"
        className="inline-flex min-h-11 items-center gap-1 font-semibold text-secondary-foreground underline underline-offset-4"
      >
        <ChevronLeft aria-hidden className="size-4" />
        Todos los himnos
      </Link>
      <h1
        aria-live="polite"
        className="text-2xl font-bold tracking-tight break-words"
      >
        {title || "Himnario"}
      </h1>
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          disabled={page === 1}
          onClick={() => go(page - 1)}
        >
          <ChevronLeft aria-hidden />
          Anterior
        </Button>
        <Button
          variant="outline"
          disabled={page === hymnal.pages}
          onClick={() => go(page + 1)}
        >
          Siguiente
          <ChevronRight aria-hidden />
        </Button>
        <Button
          variant="outline"
          aria-pressed={large}
          onClick={() => setLarge(!large)}
        >
          {large ? <ZoomOut aria-hidden /> : <ZoomIn aria-hidden />}
          {large ? "Reducir" : "Ampliar"}
        </Button>
      </div>
      {failed === page ? (
        <ErrorNotice
          error={new Error("No pudimos abrir esta página del himnario.")}
          onRetry={() => setFailed(null)}
        />
      ) : (
        <div className="max-w-full overflow-x-auto rounded-panel bg-white">
          <img
            key={page}
            src={pageImage(hymnal, page)}
            alt={`Partitura y letra: ${title}`}
            onError={() => setFailed(page)}
            className={
              large
                ? "w-[max(170%,60rem)] max-w-none p-3"
                : "mx-auto w-full max-w-3xl p-3"
            }
          />
        </div>
      )}
    </article>
  )
}
