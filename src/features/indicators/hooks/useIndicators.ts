import { useQuery } from "@tanstack/react-query"
import { fetchIndicators } from "@/features/indicators/api/indicators"
import { queryKeys } from "@/lib/queries"

export const useIndicators = () =>
  useQuery({ queryKey: queryKeys.indicators, queryFn: fetchIndicators })
