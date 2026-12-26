import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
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
