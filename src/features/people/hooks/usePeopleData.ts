import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  askAboutData,
  fetchOpenRequests,
  fetchOwnData,
  saveOwnData,
  updateOwnRecord,
} from "@/features/people/api/people"
import { queryKeys } from "@/lib/queries"

export const useOwnData = () =>
  useQuery({ queryKey: queryKeys.ownData, queryFn: fetchOwnData })

export function useSaveOwnData() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: saveOwnData,
    onSuccess: (data) => {
      client.setQueryData(queryKeys.ownData, data)
      // The birth date decides who takes part in a family or appears near.
      void client.invalidateQueries({ queryKey: queryKeys.family })
      void client.invalidateQueries({ queryKey: queryKeys.nearby })
    },
  })
}

export function useUpdateOwnRecord() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: updateOwnRecord,
    onSuccess: (data) => client.setQueryData(queryKeys.ownData, data),
  })
}

export function useAskAboutData() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: askAboutData,
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.ownData }),
  })
}

export const useOpenRequests = () =>
  useQuery({ queryKey: queryKeys.dataRequests, queryFn: fetchOpenRequests })

/** Changes that the office makes. */
export function useOfficeChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSuccess: () =>
      Promise.all(
        [queryKeys.records, queryKeys.dataRequests, queryKeys.declarations].map(
          (queryKey) => client.invalidateQueries({ queryKey })
        )
      ),
  })
}
