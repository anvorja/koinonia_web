import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  decide,
  fetchPolicy,
  fetchPrivacy,
} from "@/features/privacy/api/privacy"
import { queryKeys } from "@/lib/queries"

export const usePolicy = () =>
  useQuery({ queryKey: queryKeys.policy, queryFn: fetchPolicy })

export const usePrivacy = () =>
  useQuery({ queryKey: queryKeys.privacy, queryFn: fetchPrivacy })

/** Each decision changes what is kept and what others see. */
export function useDecision() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: decide,
    onSuccess: (privacy) => client.setQueryData(queryKeys.privacy, privacy),
    onSettled: () =>
      Promise.all(
        [
          queryKeys.privacy,
          queryKeys.ownData,
          queryKeys.ownDeclaration,
          queryKeys.policy,
          queryKeys.talents,
          queryKeys.contacts,
          queryKeys.family,
          queryKeys.nearby,
          queryKeys.visits,
        ].map((queryKey) => client.invalidateQueries({ queryKey }))
      ),
  })
}
