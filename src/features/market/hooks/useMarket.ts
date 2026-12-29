import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchMarket,
  fetchMarketBoard,
  fetchReceived,
} from "@/features/market/api/market"
import { queryKeys } from "@/lib/queries"

export const useMarket = () =>
  useQuery({ queryKey: [...queryKeys.market, "all"], queryFn: fetchMarket })

export const useReceived = (id: string) =>
  useQuery({
    queryKey: [...queryKeys.market, "received", id],
    queryFn: () => fetchReceived(id),
  })

export const useMarketBoard = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.market, "board"],
    queryFn: fetchMarketBoard,
    enabled,
  })

/** Any answer, good or bad, may mean that the screen is out of date. */
export function useMarketChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.market }),
  })
}
