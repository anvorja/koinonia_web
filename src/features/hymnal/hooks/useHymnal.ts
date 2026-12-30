import { useQuery } from "@tanstack/react-query"
import { fetchHymnal } from "@/features/hymnal/api/hymnal"
import { queryKeys } from "@/lib/queries"

export const useHymnal = () =>
  useQuery({
    queryKey: queryKeys.hymnal,
    queryFn: fetchHymnal,
    staleTime: Infinity,
  })
