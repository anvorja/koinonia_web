import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchCalls,
  fetchOpenCalls,
  fetchPlannerSettings,
  planGroups,
} from "@/features/planner/api/planner"
import { queryKeys } from "@/lib/queries"

/** Nothing is kept: each search is made again. */
export const usePlan = () => useMutation({ mutationFn: planGroups })

export const useCalls = () =>
  useQuery({ queryKey: [...queryKeys.planner, "calls"], queryFn: fetchCalls })

export const useOpenCalls = (enabled: boolean) =>
  useQuery({
    queryKey: [...queryKeys.planner, "open-calls"],
    queryFn: fetchOpenCalls,
    enabled,
  })

export const usePlannerSettings = (enabled: boolean) =>
  useQuery({
    queryKey: [...queryKeys.planner, "settings"],
    queryFn: fetchPlannerSettings,
    enabled,
  })

export function usePlannerChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.planner }),
        client.invalidateQueries({ queryKey: queryKeys.groups }),
      ]),
  })
}
