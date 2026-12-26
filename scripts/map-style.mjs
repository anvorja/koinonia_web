// Writes public/mapas/claro.json and oscuro.json, which the web and the mobile app share.
// Run it after changing a color or the file of the map: node scripts/map-style.mjs
import { writeFileSync } from "node:fs"

const REGION = "region-20261225.pmtiles"

const themes = {
  claro: {
    land: "#eef2ef",
    park: "#d3e6d9",
    built: "#e3e9e5",
    building: "#d8dfdb",
    water: "#b9d6dd",
    road: "#fdfefd",
    casing: "#ccd6d1",
    main: "#f5dfae",
    text: "#33453d",
    soft: "#4c5f56",
    halo: "#fdfefd",
  },
  oscuro: {
    land: "#17221d",
    park: "#1f3429",
    built: "#1c2924",
    building: "#26352e",
    water: "#16323a",
    road: "#3a4d44",
    casing: "#14201a",
    main: "#6b5a31",
    text: "#d9e5df",
    soft: "#afc0b7",
    halo: "#14201a",
  },
}

const width = (...stops) => [
  "interpolate",
  ["exponential", 1.6],
  ["zoom"],
  ...stops,
]
const is = (...kinds) => ["in", ["get", "kind"], ["literal", kinds]]
const name = ["coalesce", ["get", "name:es"], ["get", "name"]]

function layers(color) {
  const fill = (id, source, filter, paint, extra = {}) => ({
    id,
    type: "fill",
    source: "region",
    "source-layer": source,
    ...(filter && { filter }),
    paint: { "fill-color": paint },
    ...extra,
  })
  const line = (id, filter, paint, size, extra = {}) => ({
    id,
    type: "line",
    source: "region",
    "source-layer": "roads",
    filter,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": paint, "line-width": size },
    ...extra,
  })
  const label = (id, source, filter, size, extra = {}) => ({
    id,
    type: "symbol",
    source: "region",
    "source-layer": source,
    filter,
    ...extra,
    layout: {
      "text-field": name,
      "text-font": ["regular"],
      "text-size": size,
      "text-max-width": 8,
      ...extra.layout,
    },
    paint: {
      "text-color": color.soft,
      "text-halo-color": color.halo,
      "text-halo-width": 1.5,
      ...extra.paint,
    },
  })
  const minor = is("minor_road", "other")
  const major = is("major_road")
  const highway = is("highway")
  return [
    {
      id: "land",
      type: "background",
      paint: { "background-color": color.land },
    },
    fill(
      "built",
      "landuse",
      is("residential", "industrial", "school", "university", "hospital"),
      color.built
    ),
    fill(
      "park",
      "landuse",
      is(
        "park",
        "forest",
        "wood",
        "grass",
        "nature_reserve",
        "national_park",
        "golf_course",
        "garden",
        "cemetery",
        "pitch",
        "protected_area"
      ),
      color.park
    ),
    fill("water", "water", ["==", ["geometry-type"], "Polygon"], color.water),
    {
      id: "stream",
      type: "line",
      source: "region",
      "source-layer": "water",
      filter: ["==", ["geometry-type"], "LineString"],
      paint: { "line-color": color.water, "line-width": width(9, 0.5, 16, 4) },
    },
    fill("building", "buildings", null, color.building, { minzoom: 14 }),
    line("path", is("path"), color.casing, width(14, 0.5, 18, 3), {
      minzoom: 14,
    }),
    line("minor-casing", minor, color.casing, width(12, 0.5, 16, 9, 19, 44), {
      minzoom: 12,
    }),
    line("major-casing", major, color.casing, width(7, 0.8, 16, 14, 19, 58)),
    line("highway-casing", highway, color.casing, width(6, 1, 16, 17, 19, 64)),
    line("minor", minor, color.road, width(12, 0.3, 16, 7, 19, 40), {
      minzoom: 12,
    }),
    line("major", major, color.road, width(7, 0.5, 16, 12, 19, 54)),
    line("highway", highway, color.main, width(6, 0.7, 16, 15, 19, 60)),
    label(
      "road-name",
      "roads",
      ["any", minor, major, highway],
      ["interpolate", ["linear"], ["zoom"], 14, 12, 18, 15],
      {
        minzoom: 14,
        layout: { "symbol-placement": "line", "symbol-spacing": 260 },
        paint: { "text-color": color.text },
      }
    ),
    label(
      "place-of-interest",
      "pois",
      is(
        "place_of_worship",
        "school",
        "hospital",
        "clinic",
        "park",
        "university",
        "college",
        "marketplace",
        "supermarket",
        "police",
        "fire_station",
        "library"
      ),
      12,
      { minzoom: 15 }
    ),
    label("neighbourhood", "places", is("neighbourhood", "macrohood"), 13, {
      minzoom: 12,
      layout: { "text-font": ["medium"] },
      paint: { "text-color": color.text },
    }),
    label(
      "town",
      "places",
      is("locality"),
      ["interpolate", ["linear"], ["zoom"], 7, 12, 13, 19],
      {
        maxzoom: 15,
        layout: { "text-font": ["medium"] },
        paint: { "text-color": color.text },
      }
    ),
  ]
}

for (const [theme, color] of Object.entries(themes)) {
  const style = {
    version: 8,
    name: theme,
    glyphs: "{base}/mapas/fonts/{fontstack}/{range}.pbf",
    sources: {
      region: {
        type: "vector",
        url: `pmtiles://{base}/mapas/${REGION}`,
        attribution:
          '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>',
      },
    },
    layers: layers(color),
  }
  writeFileSync(
    new URL(`../public/mapas/${theme}.json`, import.meta.url),
    `${JSON.stringify(style, null, 1)}\n`
  )
}
