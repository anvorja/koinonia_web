import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { fetchOwnData, saveOwnData } from "@/features/people/api/people"
import {
  askForVisit,
  fetchAssignedVisits,
  fetchOpenVisits,
  fetchOwnVisit,
} from "@/features/visits/api/visits"
import { queryKeys } from "@/lib/queries"

export const useOwnVisit = () =>
  useQuery({ queryKey: [...queryKeys.visits, "own"], queryFn: fetchOwnVisit })

export const useAssignedVisits = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.visits, "assigned"],
    queryFn: fetchAssignedVisits,
    enabled,
  })

export const useOpenVisits = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.visits, "open"],
    queryFn: fetchOpenVisits,
    enabled,
  })

/** Any answer, good or bad, may mean that the screen is out of date. */
export function useVisitChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.visits }),
  })
}

/** Keeps the address first, when there is a new one. */
export function useAskForVisit() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (address: string | null) => {
      if (address !== null) {
        // Saving replaces everything, so the rest goes back as it is now.
        const { personal } = await fetchOwnData()
        await saveOwnData({
          phone: personal?.phone ?? null,
          neighborhood: personal?.neighborhood ?? null,
          about: personal?.about ?? null,
          birthDate: personal?.birthDate ?? null,
          address,
        })
      }
      await askForVisit()
    },
    onSettled: () =>
      Promise.all(
        [queryKeys.visits, queryKeys.ownData, queryKeys.privacy].map(
          (queryKey) => client.invalidateQueries({ queryKey })
        )
      ),
  })
}
