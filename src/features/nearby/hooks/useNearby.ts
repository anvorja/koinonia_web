import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchOwnNearby,
  searchNearby,
  watchNearby,
} from "@/features/nearby/api/nearby"
import type { Closeness } from "@/features/nearby/api/nearby"
import { queryKeys } from "@/lib/queries"

export const useOwnNearby = () =>
  useQuery({
    queryKey: [...queryKeys.nearby, "own"],
    queryFn: fetchOwnNearby,
  })

export const useNeighbours = (within: Closeness) =>
  useQuery({
    queryKey: [...queryKeys.nearby, "search", within],
    queryFn: () => searchNearby(within),
    // Each search counts for the limit, so it is not repeated by itself.
    refetchOnWindowFocus: false,
  })

export const useWatch = () =>
  useQuery({
    queryKey: [...queryKeys.nearby, "watch"],
    queryFn: watchNearby,
  })

export function useHomeChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.nearby }),
  })
}
