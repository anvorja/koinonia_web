import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchCatalogue,
  fetchMedicines,
  fetchOwnSharing,
  fetchSharingDesk,
  fetchSharingWork,
} from "@/features/sharing/api/sharing"
import { queryKeys } from "@/lib/queries"

const key = (part: string) => [...queryKeys.sharing, part]

export const useCatalogue = () =>
  useQuery({ queryKey: key("catalogue"), queryFn: fetchCatalogue })

export const useOwnSharing = () =>
  useQuery({ queryKey: key("own"), queryFn: fetchOwnSharing })

export const useMedicines = () =>
  useQuery({ queryKey: key("medicines"), queryFn: fetchMedicines })

/** Each reading is recorded, so it is read only when the page opens or changes. */
export const useSharingDesk = () =>
  useQuery({
    queryKey: key("desk"),
    queryFn: fetchSharingDesk,
    refetchOnWindowFocus: false,
  })

export const useSharingWork = (enabled: boolean) =>
  useQuery({ queryKey: key("work"), queryFn: fetchSharingWork, enabled })

/** Any answer, good or bad, may mean that the screen is out of date. */
export function useSharingChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.sharing }),
  })
}
