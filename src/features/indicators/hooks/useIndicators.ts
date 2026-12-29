import { useQuery } from "@tanstack/react-query"
import {
  fetchIndicators,
  fetchServiceSummary,
} from "@/features/indicators/api/indicators"
import { queryKeys } from "@/lib/queries"

export const useIndicators = () =>
  useQuery({ queryKey: queryKeys.indicators, queryFn: fetchIndicators })

export const useServiceSummary = () =>
  useQuery({ queryKey: queryKeys.serviceSummary, queryFn: fetchServiceSummary })
