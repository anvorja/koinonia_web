import { useMutation, useQuery } from "@tanstack/react-query"
import {
  beginSecondFactor,
  confirmSecondFactor,
  fetchSecondFactor,
} from "@/features/auth/api/secondFactor"
import { queryKeys } from "@/lib/queries"

export function useSecondFactor() {
  const state = useQuery({
    queryKey: queryKeys.secondFactor,
    queryFn: fetchSecondFactor,
    gcTime: 0,
  })
  // The key lives only while the page is open.
  const begin = useMutation({ mutationFn: beginSecondFactor, gcTime: 0 })
  const confirm = useMutation({ mutationFn: confirmSecondFactor })
  return { state, begin, confirm }
}
