import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchAssignedCare,
  fetchCare,
  fetchCareDesk,
  fetchIncidents,
} from "@/features/care/api/care"
import { queryKeys } from "@/lib/queries"

export const useOwnCare = () =>
  useQuery({ queryKey: [...queryKeys.care, "own"], queryFn: fetchCare })

export const useAssignedCare = () =>
  useQuery({
    queryKey: [...queryKeys.care, "assigned"],
    queryFn: fetchAssignedCare,
  })

export const useCareDesk = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.care, "desk"],
    queryFn: fetchCareDesk,
    enabled,
  })

export const useIncidents = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.care, "incidents"],
    queryFn: fetchIncidents,
    enabled,
  })

/** Any answer, good or bad, may mean that the screen is out of date. */
export function useCareChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.care }),
  })
}
