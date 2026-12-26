import { AttributionControl, Map, addProtocol, setWorkerUrl } from "maplibre-gl"
import type { StyleSpecification } from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url"
import { Protocol } from "pmtiles"
import type { Place } from "@/features/nearby/api/nearby"

// Everything comes from this site: nobody else learns what someone looks at.
setWorkerUrl(new URL(workerUrl, location.href).href)
addProtocol("pmtiles", new Protocol().tile)

const styles: Partial<Record<string, Promise<string>>> = {}

/** The mobile app reads the same files, so their addresses are completed here. */
export async function loadStyle(dark: boolean): Promise<StyleSpecification> {
  const name = dark ? "oscuro" : "claro"
  styles[name] ??= fetch(`/mapas/${name}.json`).then((response) => {
    if (!response.ok) throw new Error("The style of the map did not arrive")
    return response.text()
  })
  try {
    return JSON.parse(
      (await styles[name]).replaceAll("{base}", location.origin)
    ) as StyleSpecification
  } catch (error) {
    delete styles[name]
    throw error
  }
}

/** The region of the map that we publish. */
const BOUNDS: [number, number, number, number] = [-77.6, 2.7, -75.6, 5.1]

export function createMap(
  container: HTMLElement,
  style: StyleSpecification,
  center: Place,
  zoom: number
) {
  const map = new Map({
    container,
    style,
    center: [center.longitude, center.latitude],
    zoom,
    minZoom: 8,
    maxZoom: 19,
    maxBounds: BOUNDS,
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
    attributionControl: false,
    locale: {
      "Map.Title": "Mapa",
      "AttributionControl.ToggleAttribution": "De quién es el mapa",
    },
  })
  map.touchZoomRotate.disableRotation()
  map.keyboard.disableRotation()
  map.addControl(new AttributionControl({ compact: false }), "bottom-left")
  return map
}
