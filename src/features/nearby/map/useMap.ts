import { useEffect, useRef, useState } from "react"
import type { Map } from "maplibre-gl"
import type { Place } from "@/features/nearby/api/nearby"
import { createMap, loadStyle } from "@/features/nearby/map/createMap"
import { useDarkTheme } from "@/hooks/useDarkTheme"

/** A map that lives as long as the component, and follows the theme. */
export function useMap(start: Place, zoom: number) {
  const container = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<Map | null>(null)
  const [failed, setFailed] = useState(false)
  const dark = useDarkTheme()
  const [first] = useState({ start, zoom, dark })
  const shown = useRef(dark)
  /** Changes with each style that is ready to be drawn on; 0 while there is none. */
  const [styled, setStyled] = useState(0)

  useEffect(() => {
    let current: Map | undefined
    let gone = false
    loadStyle(first.dark)
      .then((style) => {
        if (gone || !container.current) return
        current = createMap(container.current, style, first.start, first.zoom)
        shown.current = first.dark
        current.on("style.load", () => setStyled((count) => count + 1))
        setMap(current)
      })
      // Without WebGL there is no map, but the rest of the page works.
      .catch(() => !gone && setFailed(true))
    return () => {
      gone = true
      current?.remove()
      setMap(null)
      setStyled(0)
    }
  }, [first])

  useEffect(() => {
    if (!map || shown.current === dark) return
    shown.current = dark
    let gone = false
    void loadStyle(dark)
      .then((style) => {
        if (gone) return
        setStyled(0)
        map.setStyle(style, { diff: false })
      })
      .catch(() => {})
    return () => {
      gone = true
    }
  }, [map, dark])

  return { container, map, styled, failed, dark }
}
