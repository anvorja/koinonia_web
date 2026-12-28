import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchOwnDeclaration,
  fetchReview,
  fetchWaiting,
  sendDeclaration,
  withdrawDeclaration,
} from "@/features/verification/api/declarations"
import { queryKeys } from "@/lib/queries"

type Own = Awaited<ReturnType<typeof fetchOwnDeclaration>>

const EVERY_MINUTE = 60_000
const EVERY_HALF_MINUTE = 30_000

/** While the office has not answered, it asks again, only with the page in front. */
export function useOwnDeclaration() {
  const client = useQueryClient()
  return useQuery({
    queryKey: queryKeys.ownDeclaration,
    queryFn: async () => {
      const before = client.getQueryData<Own>(queryKeys.ownDeclaration)
      const own = await fetchOwnDeclaration()
      // Once accepted it is deleted, and the account may see more than before.
      if (before?.declaration && !own.declaration) {
        void client.invalidateQueries({ queryKey: queryKeys.account })
      }
      return own
    },
    refetchInterval: ({ state }) =>
      state.data?.declaration?.status === "OPEN" ? EVERY_MINUTE : false,
  })
}

export function useSendDeclaration() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: sendDeclaration,
    onSuccess: (own) => client.setQueryData(queryKeys.ownDeclaration, own),
  })
}

export function useWithdrawDeclaration() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: withdrawDeclaration,
    onSuccess: () =>
      client.setQueryData(queryKeys.ownDeclaration, { declaration: null }),
  })
}

export const useWaiting = (enabled = true) =>
  useQuery({ queryKey: queryKeys.declarations, queryFn: fetchWaiting, enabled })

/** For who is looking at the list: new requests come in by themselves. */
export const useLiveWaiting = () =>
  useQuery({
    queryKey: queryKeys.declarations,
    queryFn: fetchWaiting,
    refetchInterval: EVERY_HALF_MINUTE,
  })

/**
 * Every reading is registered, so it is not repeated just because the window
 * gets the focus. It has its own key because, once answered, there is nothing
 * left to read again.
 */
export const useReview = (accountId: string) =>
  useQuery({
    queryKey: ["declaration-review", accountId],
    queryFn: () => fetchReview(accountId),
    refetchOnWindowFocus: false,
    gcTime: 0,
  })
