import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchOwnDeclaration,
  fetchReview,
  fetchWaiting,
  sendDeclaration,
  withdrawDeclaration,
} from "@/features/verification/api/declarations"
import { queryKeys } from "@/lib/queries"

export const useOwnDeclaration = () =>
  useQuery({
    queryKey: queryKeys.ownDeclaration,
    queryFn: fetchOwnDeclaration,
  })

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
