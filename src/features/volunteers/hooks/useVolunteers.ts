import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchClearances,
  fetchServiceDesk,
  fetchServices,
  fetchVolunteers,
} from "@/features/volunteers/api/volunteers"
import { queryKeys } from "@/lib/queries"

export const useServices = () =>
  useQuery({
    queryKey: [...queryKeys.volunteers, "board"],
    queryFn: fetchServices,
  })

export const useServiceDesk = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.volunteers, "desk"],
    queryFn: fetchServiceDesk,
    enabled,
  })

export const useVolunteers = (id: string) =>
  useQuery({
    queryKey: [...queryKeys.volunteers, "people", id],
    queryFn: () => fetchVolunteers(id),
  })

export const useClearances = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.volunteers, "clearances"],
    queryFn: fetchClearances,
    enabled,
  })

/** Any answer, good or bad, may mean that the screen is out of date. */
export function useVolunteerChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () =>
      client.invalidateQueries({ queryKey: queryKeys.volunteers }),
  })
}
