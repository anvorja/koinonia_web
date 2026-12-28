import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import {
  fetchAccess,
  fetchPersonFile,
  giveAccess,
  searchRecords,
} from "@/features/records/api/records"
import type { FileRef } from "@/features/records/api/records"
import { queryKeys } from "@/lib/queries"

/** Every reading is registered, so it is not repeated just because the window gets the focus. */
export const usePersonFile = (file: FileRef) =>
  useQuery({
    queryKey: [...queryKeys.records, file],
    queryFn: () => fetchPersonFile(file),
    refetchOnWindowFocus: false,
  })

export const useRecords = (name: string, page: number) =>
  useQuery({
    queryKey: [...queryKeys.records, "search", name, page],
    queryFn: () => searchRecords(name, page),
    placeholderData: keepPreviousData,
  })

/** Asked again after giving access: the answer comes from outside, so it is not repeated with every focus. */
export const useAccess = (recordId: string) =>
  useQuery({
    queryKey: [...queryKeys.records, "access", recordId],
    queryFn: () => fetchAccess(recordId),
    refetchOnWindowFocus: false,
  })

/** The passwords live only in the page that asked for them. */
export function useGiveAccess() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: giveAccess,
    gcTime: 0,
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.records }),
  })
}
