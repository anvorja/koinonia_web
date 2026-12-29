import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchGuests,
  fetchLearning,
  fetchLearningBoard,
} from "@/features/learning/api/learning"
import { queryKeys } from "@/lib/queries"

export const useLearning = (enabled: boolean) =>
  useQuery({
    queryKey: [...queryKeys.learning, "all"],
    queryFn: fetchLearning,
    enabled,
  })

export const useGuests = (id: string, byOffice: boolean) =>
  useQuery({
    queryKey: [...queryKeys.learning, "guests", id, byOffice],
    queryFn: () => fetchGuests(id, byOffice),
  })

export const useLearningBoard = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.learning, "board"],
    queryFn: fetchLearningBoard,
    enabled,
  })

/** Any answer, good or bad, may mean that the screen is out of date. */
export function useLearningChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.learning }),
  })
}
