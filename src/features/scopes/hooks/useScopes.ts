import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { fetchScope, fetchScopes } from "@/features/scopes/api/scopes"
import { queryKeys } from "@/lib/queries"

export const useScopes = ({ enabled = true } = {}) =>
  useQuery({ queryKey: queryKeys.scopes, queryFn: fetchScopes, enabled })

export const useScope = (id: string) =>
  useQuery({
    queryKey: [...queryKeys.scopes, id],
    queryFn: () => fetchScope(id),
  })

/** Closing one also changes the roles of people, and maybe those of the caller. */
export function useScopeChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () =>
      Promise.all(
        [queryKeys.scopes, queryKeys.people, queryKeys.account].map(
          (queryKey) => client.invalidateQueries({ queryKey })
        )
      ),
  })
}
