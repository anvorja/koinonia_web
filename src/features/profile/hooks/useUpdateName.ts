import { useMutation, useQueryClient } from "@tanstack/react-query"
import { updateDisplayName } from "@/features/profile/api/profile"
import { queryKeys } from "@/lib/queries"

export function useUpdateName() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: updateDisplayName,
    onSuccess: (account) => client.setQueryData(queryKeys.account, account),
  })
}
