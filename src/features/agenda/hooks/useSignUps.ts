import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { changeSignUp, fetchOwnSignUps } from "@/features/agenda/api/events"
import { useAuth } from "@/hooks/useAuth"
import { isTechnical } from "@/lib/people"
import { queryKeys } from "@/lib/queries"

/** Several events of a page share one request. */
export function useOwnSignUps() {
  const { status, account } = useAuth()
  return useQuery({
    queryKey: queryKeys.signUps,
    queryFn: fetchOwnSignUps,
    enabled: status === "authenticated" && !isTechnical(account),
    // The person may come back from giving what was missing.
    staleTime: 0,
  })
}

/** Any answer, good or bad, may mean that the places left are others. */
export function useSignUpChange() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: changeSignUp,
    onSettled: () =>
      Promise.all(
        [queryKeys.signUps, queryKeys.events].map((queryKey) =>
          client.invalidateQueries({ queryKey })
        )
      ),
  })
}
