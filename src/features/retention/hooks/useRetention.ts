import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { eraseExpired, fetchReview } from "@/features/retention/api/retention"
import { queryKeys } from "@/lib/queries"

export const useReview = () =>
  useQuery({ queryKey: queryKeys.retention, queryFn: fetchReview })

export function useErase() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: eraseExpired,
    // Also when it fails: the quantity may be another one.
    onSettled: () =>
      client.invalidateQueries({ queryKey: queryKeys.retention }),
  })
}
