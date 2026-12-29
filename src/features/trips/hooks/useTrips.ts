import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { fetchPassengers, fetchTrips } from "@/features/trips/api/trips"
import { queryKeys } from "@/lib/queries"

export const useTrips = () =>
  useQuery({ queryKey: [...queryKeys.trips, "board"], queryFn: fetchTrips })

export const usePassengers = (id: string) =>
  useQuery({
    queryKey: [...queryKeys.trips, "people", id],
    queryFn: () => fetchPassengers(id),
  })

/** Any answer, good or bad, may mean that the screen is out of date. */
export function useTripChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.trips }),
  })
}
