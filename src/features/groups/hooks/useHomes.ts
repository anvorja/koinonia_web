import { useQuery } from "@tanstack/react-query"
import { fetchHomeDesk, fetchOwnHome } from "@/features/groups/api/homes"
import { queryKeys } from "@/lib/queries"

export const useOwnHome = () =>
  useQuery({
    queryKey: [...queryKeys.groups, "own-home"],
    queryFn: fetchOwnHome,
  })

export const useHomeDesk = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.groups, "homes"],
    queryFn: fetchHomeDesk,
    enabled,
  })
