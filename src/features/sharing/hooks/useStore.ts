import { useQuery } from "@tanstack/react-query"
import {
  fetchDeliveries,
  fetchDelivery,
  fetchHandovers,
  fetchKits,
  fetchMovements,
  fetchOwnOffers,
  fetchStore,
  fetchStoreAccess,
  fetchWanted,
} from "@/features/sharing/api/store"
import { queryKeys } from "@/lib/queries"

// All of them start as the rest of sharing, so any change there reads them again.
const key = (...parts: string[]) => [...queryKeys.sharing, "store", ...parts]

export const useWanted = () =>
  useQuery({ queryKey: key("wanted"), queryFn: fetchWanted })

export const useOwnOffers = () =>
  useQuery({ queryKey: key("own"), queryFn: fetchOwnOffers })

export const useStoreAccess = (enabled = true) =>
  useQuery({ queryKey: key("access"), queryFn: fetchStoreAccess, enabled })

export const useStore = () =>
  useQuery({ queryKey: key("desk"), queryFn: fetchStore })

export const useKits = () =>
  useQuery({ queryKey: key("kits"), queryFn: fetchKits })

export const useMovements = (id: string) =>
  useQuery({ queryKey: key("lot", id), queryFn: () => fetchMovements(id) })

export const useDeliveries = () =>
  useQuery({ queryKey: key("deliveries"), queryFn: fetchDeliveries })

export const useDelivery = (id: string) =>
  useQuery({
    queryKey: key("delivery", id),
    queryFn: () => fetchDelivery(id),
  })

/** Each reading is recorded, so it is read only when the page opens or changes. */
export const useHandovers = () =>
  useQuery({
    queryKey: key("handovers"),
    queryFn: fetchHandovers,
    refetchOnWindowFocus: false,
  })
