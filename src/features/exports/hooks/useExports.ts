import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { exportPeople, fetchExports } from "@/features/exports/api/exports"
import { today } from "@/lib/dates"
import { saveFile } from "@/lib/download"
import { queryKeys } from "@/lib/queries"

export const useExports = () =>
  useQuery({ queryKey: queryKeys.exports, queryFn: fetchExports })

export function useExportPeople() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: exportPeople,
    // The file is never kept in the memory of the page.
    gcTime: 0,
    onSuccess: (file) => {
      saveFile(file, `personas-${today()}.xlsx`)
      return client.invalidateQueries({ queryKey: queryKeys.exports })
    },
  })
}
