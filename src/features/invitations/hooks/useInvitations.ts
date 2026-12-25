import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  acceptInvitation,
  fetchInvitations,
} from "@/features/invitations/api/invitations"
import { queryKeys } from "@/lib/queries"

export const useInvitations = () =>
  useQuery({ queryKey: queryKeys.invitations, queryFn: fetchInvitations })

/** Any answer, good or bad, may mean that the list on screen is out of date. */
export function useInvitationChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () =>
      client.invalidateQueries({ queryKey: queryKeys.invitations }),
  })
}

export function useAcceptInvitation() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: acceptInvitation,
    onSuccess: (account) => {
      client.setQueryData(queryKeys.account, account)
      // The agenda now includes what is only for the community.
      return client.invalidateQueries({ queryKey: queryKeys.events })
    },
  })
}
