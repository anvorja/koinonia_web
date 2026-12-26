import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { fetchContacts } from "@/features/talents/api/contacts"
import { queryKeys } from "@/lib/queries"

export const useContacts = (enabled = true) =>
  useQuery({ queryKey: queryKeys.contacts, queryFn: fetchContacts, enabled })

export function useContactChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.contacts }),
  })
}
