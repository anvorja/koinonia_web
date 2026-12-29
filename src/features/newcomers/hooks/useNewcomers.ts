import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchCompany,
  fetchNewcomers,
} from "@/features/newcomers/api/newcomers"
import { queryKeys } from "@/lib/queries"

export const useCompany = () =>
  useQuery({
    queryKey: [...queryKeys.newcomers, "own"],
    queryFn: fetchCompany,
  })

export const useNewcomers = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.newcomers, "desk"],
    queryFn: fetchNewcomers,
    enabled,
  })

/** Any answer, good or bad, may mean that the screen is out of date. */
export function useNewcomerChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () =>
      client.invalidateQueries({ queryKey: queryKeys.newcomers }),
  })
}
