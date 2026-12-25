import { useMutation, useQueryClient } from "@tanstack/react-query"
import { queryKeys } from "@/lib/queries"

/** Any answer, good or bad, may mean that the list on screen is out of date. */
export function useRoleChange<T>(change: (input: T) => Promise<unknown>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.people }),
  })
}
