import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchGroups,
  fetchMembers,
  fetchOwnGroups,
  fetchWaitingGroups,
} from "@/features/groups/api/groups"
import { queryKeys } from "@/lib/queries"

export const useGroups = () =>
  useQuery({ queryKey: [...queryKeys.groups, "board"], queryFn: fetchGroups })

export const useOwnGroups = () =>
  useQuery({ queryKey: [...queryKeys.groups, "own"], queryFn: fetchOwnGroups })

export const useMembers = (id: string) =>
  useQuery({
    queryKey: [...queryKeys.groups, "members", id],
    queryFn: () => fetchMembers(id),
  })

export const useWaitingGroups = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.groups, "waiting"],
    queryFn: fetchWaitingGroups,
    enabled,
  })

/** Any answer, good or bad, may mean that the screen is out of date. */
export function useGroupChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.groups }),
  })
}
