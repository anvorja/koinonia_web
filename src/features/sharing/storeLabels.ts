import {
  Apple,
  Baby,
  Bandage,
  BedDouble,
  CupSoda,
  Package,
  Pill,
  Shirt,
  SprayCan,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type {
  Category,
  Level,
  Measure,
  Movement,
  OwnOffer,
  Supply,
} from "@/features/sharing/api/store"

export const categories: Record<Category, { label: string; Icon: LucideIcon }> =
  {
    FOOD: { label: "Alimentos no perecederos y enlatados", Icon: Apple },
    DRINKS: { label: "Agua y otras bebidas", Icon: CupSoda },
    CLOTHES: { label: "Ropa y calzado", Icon: Shirt },
    HYGIENE: { label: "Aseo", Icon: SprayCan },
    DIAPERS: { label: "Pañales", Icon: Baby },
    BEDDING: { label: "Colchonetas y cobijas", Icon: BedDouble },
    MEDICINES: { label: "Medicinas", Icon: Pill },
    FIRST_AID: { label: "Botiquín: gasas, curas y vendas", Icon: Bandage },
    OTHER: { label: "Otros", Icon: Package },
  }

export const categoryList = Object.keys(categories) as Category[]

export const hasSize = (category: Category) =>
  category === "CLOTHES" || category === "DIAPERS"

export const needsDate = (category: Category) =>
  category === "FOOD" || category === "DRINKS" || category === "MEDICINES"

export const levels: Record<Level, string> = {
  URGENT: "Urgente",
  NEEDED: "Se necesita",
  ENOUGH: "Por ahora no, gracias",
}

export const levelList = Object.keys(levels) as Level[]

export const measures: Record<Measure, [one: string, many: string]> = {
  UNIT: ["unidad", "unidades"],
  PACK: ["paquete", "paquetes"],
  BOX: ["caja", "cajas"],
  BOTTLE: ["botella", "botellas"],
  CAN: ["lata", "latas"],
  BAG: ["bolsa", "bolsas"],
  KILO: ["kilo", "kilos"],
}

export const measureList = Object.keys(measures) as Measure[]

export const amountOf = (measure: Measure, quantity: number) =>
  `${quantity.toLocaleString("es-CO")} ${measures[measure][quantity === 1 ? 0 : 1]}`

export const nameOf = ({ name, size }: Pick<Supply, "name" | "size">) =>
  size ? `${name}, talla ${size}` : name

export const describeSupply = (supply: Supply) =>
  `${nameOf(supply)}: ${amountOf(supply.measure, supply.quantity)}`

/** How much of a category there is. What is counted in another way is not mixed. */
export function totalOf(supplies: Supply[], category: Category) {
  const totals = new Map<Measure, number>()
  for (const each of supplies) {
    if (each.category === category)
      totals.set(each.measure, (totals.get(each.measure) ?? 0) + each.quantity)
  }
  return [...totals].map(([measure, sum]) => amountOf(measure, sum)).join(", ")
}

export function describeOffer({ status, reason }: OwnOffer) {
  switch (status) {
    case "EXPECTED":
      return "Llévalo a la iglesia cuando puedas"
    case "RECEIVED":
      return "Ya llegó a la iglesia. ¡Gracias!"
    case "DECLINED":
      return `No se pudo recibir: ${reason}`
  }
}

export const movementLabels: Record<Movement["kind"], string> = {
  RECEIVED: "Llegó",
  DELIVERED: "Salió en una entrega",
  PUT_BACK: "Volvió, porque no se entregó",
  COUNTED: "Se corrigió la cantidad",
  DISCARDED: "Se descartó",
}
