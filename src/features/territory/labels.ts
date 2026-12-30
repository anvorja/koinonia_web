import type { CoverageState } from "@/features/territory/api/territory"

export const countOf = (many: number, one: string) =>
  `${many} ${many === 1 ? one : `${one}s`}`

export const comunaName = (code: string | null) =>
  code === null ? "Zona rural" : `Comuna ${Number(code)}`

/** A hidden number is never zero. */
export const waiting = (people: number | null) =>
  people === null
    ? "Menos de 5 esperan"
    : people === 0
      ? "Nadie espera"
      : `${people} esperan`

export const states: {
  state: CoverageState
  title: string
  meaning: (needed: number) => string
}[] = [
  {
    state: "NEEDS_GROUP",
    title: "Falta un grupo",
    meaning: (needed) =>
      `Esperan ${needed} personas o más y no caben en los grupos del barrio ni en los de los vecinos.`,
  },
  {
    state: "COVERED",
    title: "Hay cupos cerca",
    meaning: (needed) =>
      `Esperan ${needed} o más, pero caben en los grupos que ya hay. Conviene contarles que existen.`,
  },
  {
    state: "FEW",
    title: "Pocas personas",
    meaning: (needed) => `Esperan menos de ${needed}.`,
  },
]
