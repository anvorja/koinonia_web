import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchBoard,
  fetchEmergencies,
  fetchLed,
  fetchTasks,
} from "@/features/emergency/api/emergency"
import { queryKeys } from "@/lib/queries"

const EVERY_MINUTE = 60_000
const EVERY_HALF_MINUTE = 30_000

export const useEmergencies = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.emergency, "current"],
    queryFn: fetchEmergencies,
    refetchInterval: EVERY_MINUTE,
    enabled,
  })

export const useEmergencyTasks = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.emergency, "tasks"],
    queryFn: fetchTasks,
    refetchInterval: EVERY_MINUTE,
    enabled,
  })

export const useLedEmergencies = (enabled: boolean) =>
  useQuery({
    queryKey: [...queryKeys.emergency, "led"],
    queryFn: fetchLed,
    enabled,
  })

export const useEmergencyBoard = (id: string) =>
  useQuery({
    queryKey: [...queryKeys.emergency, "board", id],
    queryFn: () => fetchBoard(id),
    refetchInterval: EVERY_HALF_MINUTE,
  })

/** Any answer, good or bad, may mean that the screen is out of date. */
export function useEmergencyChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () =>
      client.invalidateQueries({ queryKey: queryKeys.emergency }),
  })
}
