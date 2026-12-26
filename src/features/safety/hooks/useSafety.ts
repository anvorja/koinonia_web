import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchBlocked,
  fetchCommunityPerson,
  fetchOwnReports,
} from "@/features/safety/api/safety"
import { queryKeys } from "@/lib/queries"

export const useCommunityPerson = (id: string | null | undefined) =>
  useQuery({
    queryKey: [...queryKeys.community, id],
    queryFn: () => fetchCommunityPerson(id ?? ""),
    enabled: Boolean(id),
  })

export const useOwnReports = () =>
  useQuery({ queryKey: queryKeys.ownReports, queryFn: fetchOwnReports })

export const useBlocked = () =>
  useQuery({ queryKey: queryKeys.blocked, queryFn: fetchBlocked })

/** What each person does to protect themselves. */
export function useSafetyChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    // Without waiting: the page may leave before the new data arrives.
    onSettled: () => {
      for (const queryKey of [
        queryKeys.ownReports,
        queryKeys.blocked,
        queryKeys.community,
        queryKeys.talents,
        queryKeys.contacts,
        queryKeys.family,
      ])
        void client.invalidateQueries({ queryKey })
    },
  })
}
