import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { fetchReport, fetchReports } from "@/features/safety/api/reports"
import { queryKeys } from "@/lib/queries"

const EVERY_HALF_MINUTE = 30_000

export const useReports = (closed: boolean, enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.reports, closed ? "closed" : "open"],
    queryFn: () => fetchReports(closed),
    enabled,
    // New ones come in by themselves, only with the page in front.
    refetchInterval: closed ? false : EVERY_HALF_MINUTE,
  })

export const useReport = (id: string) =>
  useQuery({
    queryKey: [...queryKeys.reports, id],
    queryFn: () => fetchReport(id),
    // Each reading is recorded, so it only happens when someone opens it.
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })

/** Any answer, good or bad, may mean that the screen is out of date. */
export function useReportChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.reports }),
  })
}
