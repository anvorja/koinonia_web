import { useQuery } from "@tanstack/react-query"
import { fetchManual } from "@/features/manual/api/manual"
import { queryKeys } from "@/lib/queries"

export const useManual = () =>
  useQuery({ queryKey: queryKeys.manual, queryFn: fetchManual })
