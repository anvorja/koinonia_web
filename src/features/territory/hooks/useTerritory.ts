import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  drawSector,
  fetchAreas,
  fetchDistribution,
  fetchInterest,
  fetchOwnArea,
  fetchSectors,
  fetchSummary,
  stopWantingGroup,
  wantGroup,
} from "@/features/territory/api/territory"
import type { GroupNeeds } from "@/features/territory/api/territory"
import { queryKeys } from "@/lib/queries"

/** The map only changes with a new version of the application. */
export const useAreas = () =>
  useQuery({
    queryKey: ["areas"],
    queryFn: fetchAreas,
    staleTime: Infinity,
  })

/** Belongs to the groups: entering one ends it. */
export const useInterest = () =>
  useQuery({
    queryKey: [...queryKeys.groups, "interest"],
    queryFn: fetchInterest,
  })

/** Asked every time, because it changes in other screens. */
export const useOwnArea = (enabled: boolean) =>
  useQuery({
    queryKey: [...queryKeys.territory, "own"],
    queryFn: fetchOwnArea,
    enabled,
    staleTime: 0,
  })

export function useInterestChange() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (needs: GroupNeeds | null) => {
      await (needs ? wantGroup(needs) : stopWantingGroup())
    },
    onSettled: () =>
      client.invalidateQueries({ queryKey: [...queryKeys.groups, "interest"] }),
  })
}

export const useSummary = () =>
  useQuery({
    queryKey: [...queryKeys.territory, "summary"],
    queryFn: fetchSummary,
  })

export const useDistribution = () =>
  useQuery({
    queryKey: [...queryKeys.territory, "distribution"],
    queryFn: fetchDistribution,
  })

export const useSectors = () =>
  useQuery({
    queryKey: [...queryKeys.territory, "sectors"],
    queryFn: fetchSectors,
  })

export function useDrawSector() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: drawSector,
    onSettled: () =>
      client.invalidateQueries({ queryKey: queryKeys.territory }),
  })
}
