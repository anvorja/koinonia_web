import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchFamily,
  fetchMinorCases,
  fetchMinorReview,
} from "@/features/family/api/family"
import { queryKeys } from "@/lib/queries"

export const useFamily = (enabled = true) =>
  useQuery({ queryKey: queryKeys.family, queryFn: fetchFamily, enabled })

export const useMinorCases = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.minorCases,
    queryFn: fetchMinorCases,
    enabled,
  })

/** Looking at the records of a minor leaves a trace, so it is not repeated. */
export const useMinorReview = (id: string) =>
  useQuery({
    queryKey: [...queryKeys.minorCases, id],
    queryFn: () => fetchMinorReview(id),
    refetchOnWindowFocus: false,
  })

/** Any answer, good or bad, may mean that the screen is out of date. */
export function useFamilyChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => {
      void client.invalidateQueries({
        queryKey: queryKeys.minorCases,
        exact: true,
      })
      return client.invalidateQueries({ queryKey: queryKeys.family })
    },
  })
}
