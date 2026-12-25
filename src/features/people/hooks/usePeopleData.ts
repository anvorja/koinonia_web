import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  askAboutData,
  fetchOpenRequests,
  fetchOwnData,
  fetchPersonFile,
  saveOwnData,
} from "@/features/people/api/people"
import { queryKeys } from "@/lib/queries"

export const useOwnData = () =>
  useQuery({ queryKey: queryKeys.ownData, queryFn: fetchOwnData })

export function useSaveOwnData() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: saveOwnData,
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

/** Every reading is registered, so it is not repeated just because the window gets the focus. */
export const usePersonFile = (accountId: string) =>
  useQuery({
    queryKey: [...queryKeys.records, accountId],
    queryFn: () => fetchPersonFile(accountId),
    refetchOnWindowFocus: false,
  })

export const useOpenRequests = () =>
  useQuery({ queryKey: queryKeys.dataRequests, queryFn: fetchOpenRequests })

/** Changes that the office makes. */
export function useOfficeChange<I>(change: (input: I) => Promise<null>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSuccess: () =>
      Promise.all(
        [queryKeys.records, queryKeys.dataRequests].map((queryKey) =>
          client.invalidateQueries({ queryKey })
        )
      ),
  })
}
