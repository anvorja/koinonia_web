import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import {
  fetchOwnTalents,
  fetchPersonTalents,
  fetchTalentReviews,
  searchTalents,
} from "@/features/talents/api/talents"
import { queryKeys } from "@/lib/queries"

export const useOwnTalents = () =>
  useQuery({
    queryKey: [...queryKeys.talents, "own"],
    queryFn: fetchOwnTalents,
  })

export const useTalentSearch = (filters: string) =>
  useInfiniteQuery({
    queryKey: [...queryKeys.talents, "search", filters],
    queryFn: ({ pageParam }) => searchTalents(filters, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: ({ next }) => next,
    // Each search counts for the limit, so it is not repeated by itself.
    refetchOnWindowFocus: false,
  })

export const usePersonTalents = (accountId: string, enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.talents, "person", accountId],
    queryFn: () => fetchPersonTalents(accountId),
    enabled: enabled && accountId !== "",
  })

export const useTalentReviews = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.talentReviews,
    queryFn: fetchTalentReviews,
    enabled,
  })

/** Any answer, good or bad, may mean that the screen is out of date. */
export function useTalentChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => {
      void client.invalidateQueries({ queryKey: queryKeys.talentReviews })
      return client.invalidateQueries({ queryKey: queryKeys.talents })
    },
  })
}
