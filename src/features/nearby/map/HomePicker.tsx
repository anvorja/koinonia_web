import { MapPin } from "lucide-react"
import { useEffect, useState } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { markHome } from "@/features/nearby/api/nearby"
import type { Place } from "@/features/nearby/api/nearby"
import { useHomeChange } from "@/features/nearby/hooks/useNearby"
import { MapFrame } from "@/features/nearby/map/MapFrame"
import { useMap } from "@/features/nearby/map/useMap"

const CITY: Place = { latitude: 3.4372, longitude: -76.5225 }
/** From here the streets have their names. */
const NEAR_ENOUGH = 16

/** The mark stays in the middle and the map moves, also with the arrow keys. */
export default function HomePicker({
  home,
  onDone,
  onCancel,
}: {
  home: Place | null
  onDone: () => void
  onCancel?: () => void
}) {
  const { container, map, failed } = useMap(home ?? CITY, home ? 17 : 12)
  const [near, setNear] = useState(home !== null)
  const save = useHomeChange(markHome)
  useEffect(() => {
    if (!map) return
    const look = () => setNear(map.getZoom() >= NEAR_ENOUGH)
    map.on("zoomend", look)
    return () => {
      map.off("zoomend", look)
    }
  }, [map])
  const mark = () => {
    if (!map || save.isPending) return
    const { lat, lng } = map.getCenter()
    save.mutate({ latitude: lat, longitude: lng }, { onSuccess: onDone })
  }
  return (
    <div className="max-w-3xl space-y-4">
      <p id="home-help" className="max-w-prose">
        Mueve el mapa hasta que la marca quede sobre tu casa. Busca primero tu
        barrio y luego acércate a tu calle.
      </p>
      <MapFrame
        container={container}
        map={map}
        failed={failed}
        label="Mapa para marcar tu casa"
        className="h-[min(28rem,60svh)]"
      >
        <MapPin
          aria-hidden
          strokeWidth={2}
          className="pointer-events-none absolute top-1/2 left-1/2 size-12 -translate-x-1/2 -translate-y-[92%] fill-primary text-primary-foreground"
        />
      </MapFrame>
      <FormResult error={save.error} />
      <div className="flex flex-wrap items-center gap-3">
        <Button
          disabled={!map || !near || save.isPending}
          aria-describedby="home-near"
          onClick={mark}
        >
          {save.isPending ? "Guardando…" : "Vivo aquí"}
        </Button>
        {onCancel && (
          <Button
            variant="outline"
            disabled={save.isPending}
            onClick={onCancel}
          >
            Volver
          </Button>
        )}
        <p id="home-near" className="text-muted-foreground empty:hidden">
          {map && !near && "Acércate más para ver el nombre de tu calle."}
        </p>
      </div>
    </div>
  )
}
