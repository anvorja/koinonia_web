import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchGuests,
  fetchManagedEvents,
  markGuest,
} from "@/features/publishing/api/events"
import { fetchManagedChurch } from "@/features/publishing/api/church"
import { fetchManagedTexts } from "@/features/publishing/api/welcome"
import { queryKeys } from "@/lib/queries"

export const useManagedEvents = () =>
  useQuery({ queryKey: queryKeys.managedEvents, queryFn: fetchManagedEvents })

const guests = (id: string) => [...queryKeys.managedEvents, "guests", id]

export const useGuests = (id: string) =>
  useQuery({ queryKey: guests(id), queryFn: () => fetchGuests(id) })

export function useMarkGuest(id: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: markGuest,
    onSettled: () => client.invalidateQueries({ queryKey: guests(id) }),
  })
}

export const useManagedTexts = ({ enabled = true } = {}) =>
  useQuery({
    queryKey: queryKeys.managedTexts,
    queryFn: fetchManagedTexts,
    enabled,
  })

export const useManagedChurch = () =>
  useQuery({ queryKey: queryKeys.managedChurch, queryFn: fetchManagedChurch })

/** What the office changes is also what everyone reads. */
function useChange<I, O>(
  change: (input: I) => Promise<O>,
  keys: readonly (readonly string[])[]
) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    // Without waiting: the new data can replace the page that has to go back to the list.
    onSettled: () => {
      for (const queryKey of keys) void client.invalidateQueries({ queryKey })
    },
  })
}

export const useEventChange = <I, O>(change: (input: I) => Promise<O>) =>
  useChange(change, [queryKeys.managedEvents, queryKeys.events])

export const useTextChange = <I, O>(change: (input: I) => Promise<O>) =>
  useChange(change, [queryKeys.managedTexts, queryKeys.welcome])

export const useChurchChange = <I, O>(change: (input: I) => Promise<O>) =>
  useChange(change, [queryKeys.managedChurch, queryKeys.church])
