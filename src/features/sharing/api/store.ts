import { request } from "@/lib/api"

export type Category =
  | "CLOTHES"
  | "FOOD"
  | "DRINKS"
  | "HYGIENE"
  | "DIAPERS"
  | "BEDDING"
  | "MEDICINES"
  | "FIRST_AID"
  | "OTHER"

export type Measure =
  "UNIT" | "PACK" | "BOX" | "BOTTLE" | "CAN" | "BAG" | "KILO"

export type Level = "URGENT" | "NEEDED" | "ENOUGH"

export type Wanted = {
  category: Category
  level: Level
  note: string | null
}

export type Supply = {
  category: Category
  name: string
  size: string | null
  measure: Measure
  quantity: number
}

export type OwnOffer = Supply & {
  id: string
  status: "EXPECTED" | "RECEIVED" | "DECLINED"
  reason: string | null
}

export type StoreAccess = {
  works: boolean
  /** Sees everything, and says what is needed. */
  officer: boolean
  /** Sees everything but medicines. */
  keeper: boolean
  /** Checks the medicines and hands them over. */
  health: boolean
  waiting: number
}

export type ExpectedOffer = Supply & {
  id: string
  giver: string | null
  mine: boolean
  createdAt: string
}

export type Lot = Supply & {
  id: string
  expiresOn: string | null
  expired: boolean
  /** In less than a month. */
  soon: boolean
  prescription: boolean
  needsCheck: boolean
  version: number
}

export type Movement = {
  kind: "RECEIVED" | "DELIVERED" | "PUT_BACK" | "COUNTED" | "DISCARDED"
  change: number
  reason: string | null
  who: string | null
  when: string
}

export type Line = Supply & { expiresOn: string | null; prescription: boolean }

export type Delivery = {
  id: string
  number: number
  kind: "INSTITUTION" | "INTERNAL"
  destination: string
  recipient: string | null
  role: string | null
  who: string | null
  createdAt: string
  lines: Line[]
}

export type Handover = {
  needId: string
  person: string | null
  mine: boolean
  /** The reader may hand it over. */
  able: boolean
  prescription: boolean
  lines: Line[]
  version: number
}

export type Wish = { lotId: string; quantity: number }

/** `quantity` is for one family; `missing`, to reach all of them. */
export type KitLine = Supply & { have: number; missing: number }

export type Kit = {
  id: string
  name: string
  /** How many the church wants to reach. */
  families: number
  /** How many can receive everything today. */
  complete: number
  lines: KitLine[]
  version: number
}

type SupplyBody = Omit<Supply, "size"> & {
  size: string
  /** Of a medicine: closed, in its box and without special care. */
  fit: boolean
}

export type Arrival = SupplyBody & {
  expiresOn: string | null
  prescription: boolean
}

const api = "/api/v1"
const store = `${api}/store`
const post = <T = void>(url: string, body?: unknown) =>
  request<T>(url, { method: "POST", body })

/** Anyone may read it, even without an account. */
export const fetchWanted = () => request<Wanted[]>(`${api}/supplies/wanted`)

export const saveWanted = (body: {
  category: Category
  level: Level
  note: string
}) => request<void>(`${api}/admin/wanted`, { method: "PUT", body })

export const fetchOwnOffers = () => request<OwnOffer[]>(`${api}/me/supplies`)

export const offerSupplies = (body: SupplyBody) =>
  post(`${api}/me/supplies`, body)

export const withdrawSupplies = (id: string) =>
  request<void>(`${api}/me/supplies/${id}`, { method: "DELETE" })

export const fetchStoreAccess = () => request<StoreAccess>(`${api}/me/store`)

export const fetchStore = () =>
  request<{ offers: ExpectedOffer[]; lots: Lot[] }>(store)

/** `offerId`: what someone said they would bring. Null when nobody said it. */
export const receiveSupplies = ({
  offerId,
  ...body
}: Arrival & { offerId: string | null }) =>
  post(offerId ? `${store}/offers/${offerId}/arrival` : `${store}/lots`, body)

export const refuseSupplies = ({
  id,
  reason,
}: {
  id: string
  reason: string
}) => post(`${store}/offers/${id}/rejection`, { reason })

/** `count`: what is left on the shelf. `discard`: how much is thrown away. */
export const correctLot = ({
  id,
  how,
  ...body
}: {
  id: string
  how: "count" | "discard"
  quantity: number
  reason: string
  version: number
}) => post(`${store}/lots/${id}/${how}`, body)

export const checkLot = ({
  id,
  ...body
}: {
  id: string
  good: boolean
  prescription?: boolean
  reason?: string
}) => post(`${store}/lots/${id}/check`, body)

export const fetchMovements = (id: string) =>
  request<Movement[]>(`${store}/lots/${id}/movements`)

export const deliverToInstitution = (body: {
  institution: string
  recipient: string
  role: string
  lines: Wish[]
}) => post<{ id: string }>(`${store}/deliveries/institution`, body)

export const deliverWithin = (body: { purpose: string; lines: Wish[] }) =>
  post<{ id: string }>(`${store}/deliveries/internal`, body)

export const fetchDeliveries = () => request<Delivery[]>(`${store}/deliveries`)

export const fetchDelivery = (id: string) =>
  request<Delivery>(`${store}/deliveries/${id}`)

/** Each reading is recorded. */
export const fetchHandovers = () => request<Handover[]>(`${store}/handovers`)

export const handSupplies = ({
  needId,
  ...body
}: {
  needId: string
  prescriptionSeen: boolean
  version: number
}) => post(`${store}/handovers/${needId}`, body)

export const prepareSupplies = ({
  id,
  ...body
}: {
  id: string
  version: number
  lines: Wish[]
}) => post(`${api}/admin/needs/${id}/supplies`, body)

export const fetchKits = () => request<Kit[]>(`${store}/kits`)

/** `id`: the one that changes. Null for a new one. */
export const saveKit = ({
  id,
  ...body
}: {
  id: string | null
  name: string
  families: number
  lines: Supply[]
  version: number
}) =>
  request<void>(`${api}/admin/kits${id ? `/${id}` : ""}`, {
    method: id ? "PUT" : "POST",
    body,
  })

export const deleteKit = (id: string) =>
  request<void>(`${api}/admin/kits/${id}`, { method: "DELETE" })

/** What is missing goes to the public list, without amounts. */
export const askForKit = (id: string) => post(`${api}/admin/kits/${id}/request`)

/** What to take from the inventory. Nothing leaves yet. */
export const pickKit = ({ id, families }: { id: string; families: number }) =>
  request<Wish[]>(`${store}/kits/${id}/pick?families=${families}`)
