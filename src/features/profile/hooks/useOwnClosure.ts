import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  closeOwnAccount,
  recoverOwnAccount,
} from "@/features/profile/api/profile"

/** Everything is read again: what they could see changed. */
function useChange<I>(change: (input: I) => Promise<null>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSuccess: () => client.resetQueries(),
  })
}

export const useCloseAccount = () => useChange(closeOwnAccount)

export const useRecoverAccount = () =>
  useChange<void>(() => recoverOwnAccount())
