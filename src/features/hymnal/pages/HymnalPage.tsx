import { Link, useSearchParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { LabeledInput } from "@/components/ui/labeled"
import type { Hymn } from "@/features/hymnal/api/hymnal"
import { useHymnal } from "@/features/hymnal/hooks/useHymnal"
import { plain } from "@/lib/text"

const words = (text: string) => plain(text).replace(/[^\p{L}\p{N}]+/gu, " ")

function search(hymns: Hymn[], text: string) {
  const wanted = words(text).trim()
  if (/^\d+$/.test(wanted)) {
    return hymns
      .filter(({ number }) => String(number).startsWith(wanted))
      .sort((one, other) => one.number - other.number)
  }
  return hymns.filter(({ title }) => words(title).includes(wanted))
}

export function HymnalPage() {
  const { data: hymnal, error, refetch } = useHymnal()
  // In the address, so coming back from a hymn keeps what was found.
  const [params, setParams] = useSearchParams()
  const text = params.get("buscar") ?? ""
  const found = hymnal ? search(hymnal.hymns, text) : []
  return (
    <div className="space-y-8">
      <PageHeader
        title="Himnario"
        description="El Himnario Bautista, para cantar en los cultos y en casa."
      />
      {error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : hymnal === undefined ? (
        <p role="status">Abriendo el himnario…</p>
      ) : hymnal === null ? (
        <p className="panel px-5 py-6 text-muted-foreground">
          El himnario todavía no está publicado.
        </p>
      ) : (
        <div className="max-w-2xl space-y-6">
          <LabeledInput
            label="Buscar por número o título"
            type="search"
            autoComplete="off"
            value={text}
            onChange={({ target }) =>
              setParams(target.value ? { buscar: target.value } : {}, {
                replace: true,
              })
            }
          />
          <p role="status" className="text-sm text-muted-foreground">
            {found.length === 1 ? "1 himno" : `${found.length} himnos`}
          </p>
          {found.length > 0 ? (
            <ul className="divide-y panel px-5">
              {found.map(({ number, title, page }) => (
                <li key={number}>
                  <Link
                    to={`/himnario/${page}`}
                    className="flex min-h-12 items-baseline gap-4 py-3 hover:underline"
                  >
                    <span className="w-9 shrink-0 text-right font-semibold text-muted-foreground tabular-nums">
                      {number}
                    </span>
                    <span className="min-w-0 break-words">{title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              No encontramos ese himno. Prueba con otra palabra del título o con
              su número.
            </p>
          )}
          <Rights />
        </div>
      )}
    </div>
  )
}

function Rights() {
  return (
    <p className="text-sm text-muted-foreground">
      Himnario Bautista, con licencia de Casa Bautista de Publicaciones y de las
      demás editoriales titulares para la Primera Iglesia Bautista de Cali. Cada
      himno conserva sus créditos y avisos de derechos. No se puede copiar,
      vender ni publicar en otros sitios.{" "}
      <Link
        to="/privacidad"
        className="font-semibold text-secondary-foreground underline underline-offset-4"
      >
        Leer más
      </Link>
    </p>
  )
}
