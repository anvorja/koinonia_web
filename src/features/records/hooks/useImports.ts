import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { fetchImport, fetchImports } from "@/features/records/api/imports"
import { queryKeys } from "@/lib/queries"

export const useImports = () =>
  useQuery({ queryKey: queryKeys.imports, queryFn: fetchImports })

/** It does not change under the eyes of the person who is reviewing. */
export const useImport = (id: string) =>
  useQuery({
    queryKey: [...queryKeys.imports, id],
    queryFn: () => fetchImport(id),
    refetchOnWindowFocus: false,
  })

export function useImportChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSuccess: () =>
      Promise.all(
        [queryKeys.imports, queryKeys.records, queryKeys.indicators].map(
          (queryKey) => client.invalidateQueries({ queryKey })
        )
      ),
  })
}
