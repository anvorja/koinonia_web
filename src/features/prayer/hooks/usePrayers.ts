import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchBoard,
  fetchOwnPrayers,
  fetchPrayerGroups,
  fetchPublishedPrayers,
  fetchWaitingPrayers,
} from "@/features/prayer/api/prayer"
import { queryKeys } from "@/lib/queries"

export const useBoard = () =>
  useQuery({ queryKey: [...queryKeys.prayers, "board"], queryFn: fetchBoard })

export const useOwnPrayers = () =>
  useQuery({
    queryKey: [...queryKeys.prayers, "own"],
    queryFn: fetchOwnPrayers,
  })

export const usePrayerGroups = () =>
  useQuery({
    queryKey: [...queryKeys.prayers, "groups"],
    queryFn: fetchPrayerGroups,
  })

export const useWaitingPrayers = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.prayers, "waiting"],
    queryFn: fetchWaitingPrayers,
    enabled,
  })

export const usePublishedPrayers = () =>
  useQuery({
    queryKey: [...queryKeys.prayers, "published"],
    queryFn: fetchPublishedPrayers,
  })

/** Any answer, good or bad, may mean that the screen is out of date. */
export function usePrayerChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.prayers }),
  })
}
