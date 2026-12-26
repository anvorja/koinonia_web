import { Minus, Plus } from "lucide-react"
import type { ReactNode, RefObject } from "react"
import type { Map } from "maplibre-gl"

const zoomButton =
  "grid size-12 place-items-center bg-card text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"

export function MapFrame({
  container,
  map,
  failed,
  label,
  className,
  children,
}: {
  container: RefObject<HTMLDivElement | null>
  map: Map | null
  failed: boolean
  label: string
  className: string
  children?: ReactNode
}) {
  if (failed) {
    return (
      <p className="rounded-2xl bg-card px-5 py-6">
        Este navegador no pudo mostrar el mapa. Actualízalo o prueba en otro.
      </p>
    )
  }
  return (
    <div
      role="region"
      aria-label={label}
      className={`relative isolate overflow-hidden rounded-2xl bg-muted ${className}`}
    >
      {/* The styles of the library make it relative, so it takes its size from here. */}
      <div ref={container} className="size-full" />
      {children}
      {map && (
        <div className="absolute top-3 right-3 divide-y overflow-hidden rounded-xl border">
          <button
            type="button"
            aria-label="Acercar"
            className={zoomButton}
            onClick={() => map.zoomIn()}
          >
            <Plus aria-hidden className="size-5" />
          </button>
          <button
            type="button"
            aria-label="Alejar"
            className={zoomButton}
            onClick={() => map.zoomOut()}
          >
            <Minus aria-hidden className="size-5" />
          </button>
        </div>
      )}
    </div>
  )
}
