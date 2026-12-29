import { useEffect } from "react"
import type { GeoJSONSource, Map } from "maplibre-gl"
import type { Place, Watched } from "@/features/nearby/api/nearby"
import { CITY, pointKey } from "@/features/nearby/labels"
import { MapFrame } from "@/features/nearby/map/MapFrame"
import { useMap } from "@/features/nearby/map/useMap"

const position = ({ latitude, longitude }: Place) => [longitude, latitude]

const at = (place: Place, properties: Record<string, string | boolean>) => ({
  type: "Feature" as const,
  geometry: { type: "Point" as const, coordinates: position(place) },
  properties,
})

const collection = (features: ReturnType<typeof at>[]) => ({
  type: "FeatureCollection" as const,
  features,
})

/** One soft circle for each point, never a pin: it is an area, not a door. */
function draw(
  map: Map,
  home: Place | null,
  found: Watched[],
  selected: string | null,
  dark: boolean
) {
  const points = byPoint(found)
  const people = collection(
    [...points].map(([key, those]) =>
      at(those[0].point, {
        key,
        count: those.length > 1 ? `${those.length} personas` : "",
        selected: key === selected,
      })
    )
  )
  const source = map.getSource<GeoJSONSource>("people")
  if (source) {
    source.setData(people)
    return
  }
  const accent = dark ? "#19e6a2" : "#00754f"
  const text = dark ? "#f2f3f3" : "#0c0d0d"
  const halo = dark ? "#070808" : "#ffffff"
  map.addSource("people", { type: "geojson", data: people })
  if (home)
    map.addSource("home", { type: "geojson", data: collection([at(home, {})]) })
  map.addLayer({
    id: "people",
    type: "circle",
    source: "people",
    paint: {
      "circle-color": ["case", ["get", "selected"], "#e9be62", accent],
      "circle-opacity": ["case", ["get", "selected"], 0.65, 0.35],
      "circle-stroke-color": accent,
      "circle-stroke-width": 1.5,
      // About as wide as the margin, once it is wider than a finger.
      "circle-radius": [
        "interpolate",
        ["exponential", 2],
        ["zoom"],
        15,
        14,
        19,
        220,
      ],
    },
  })
  map.addLayer({
    id: "people-count",
    type: "symbol",
    source: "people",
    layout: {
      "text-field": ["get", "count"],
      "text-font": ["medium"],
      "text-size": 15,
      // Above its circle, where the mark of the own home cannot cover it.
      "text-anchor": "bottom",
      "text-offset": [0, -0.85],
      "text-allow-overlap": true,
    },
    paint: {
      "text-color": text,
      "text-halo-color": halo,
      "text-halo-width": 1.5,
    },
  })
  if (!home) return
  map.addLayer({
    id: "home",
    type: "circle",
    source: "home",
    paint: {
      "circle-color": text,
      "circle-radius": 7,
      "circle-stroke-color": halo,
      "circle-stroke-width": 3,
    },
  })
  map.addLayer({
    id: "home-name",
    type: "symbol",
    source: "home",
    layout: {
      "text-field": "Tu casa",
      "text-font": ["medium"],
      "text-size": 14,
      "text-anchor": "top",
      "text-offset": [0, 0.9],
      "text-allow-overlap": true,
    },
    paint: {
      "text-color": text,
      "text-halo-color": halo,
      "text-halo-width": 2,
    },
  })
}

function byPoint(found: Watched[]) {
  const points = new globalThis.Map<string, Watched[]>()
  for (const each of found) {
    const key = pointKey(each)
    points.set(key, [...(points.get(key) ?? []), each])
  }
  return points
}

export default function NeighbourMap({
  home,
  found,
  meters = 0,
  selected,
  onSelect,
}: {
  /** Null for who looks at the whole city without a home on it. */
  home: Place | null
  found: Watched[]
  /** How far the search goes. */
  meters?: number
  selected: string | null
  onSelect: (point: string | null) => void
}) {
  const { container, map, styled, failed, dark } = useMap(
    home ?? CITY,
    home ? 14 : 11
  )

  useEffect(() => {
    // Also after a change of theme, which empties the map.
    if (map && styled) draw(map, home, found, selected, dark)
  }, [map, styled, home, found, selected, dark])

  useEffect(() => {
    if (!map || !home) return
    const tall = meters / 111_195
    const wide = tall / Math.cos((home.latitude * Math.PI) / 180)
    map.fitBounds(
      [
        [home.longitude - wide, home.latitude - tall],
        [home.longitude + wide, home.latitude + tall],
      ],
      { padding: 24, maxZoom: 17, animate: false }
    )
  }, [map, home, meters])

  useEffect(() => {
    if (!map || home || found.length === 0) return
    const south = Math.min(...found.map(({ point }) => point.latitude))
    const north = Math.max(...found.map(({ point }) => point.latitude))
    const west = Math.min(...found.map(({ point }) => point.longitude))
    const east = Math.max(...found.map(({ point }) => point.longitude))
    map.fitBounds(
      [
        [west, south],
        [east, north],
      ],
      { padding: 48, maxZoom: 15, animate: false }
    )
  }, [map, home, found])

  useEffect(() => {
    if (!map) return
    const choose = (event: { point: { x: number; y: number } }) => {
      if (!map.getLayer("people")) return
      const [hit] = map.queryRenderedFeatures([event.point.x, event.point.y], {
        layers: ["people"],
      })
      onSelect(hit ? String(hit.properties.key) : null)
    }
    map.on("click", choose)
    return () => {
      map.off("click", choose)
    }
  }, [map, onSelect])

  return (
    <MapFrame
      container={container}
      map={map}
      failed={failed}
      label="Mapa de personas de la comunidad. La lista tiene lo mismo."
      className="h-[min(24rem,50svh)] lg:h-[min(40rem,70svh)]"
    />
  )
}
