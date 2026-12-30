import { useQuery } from "@tanstack/react-query"
import { fetchChurch, fetchChurchGroup } from "@/features/welcome/api/church"
import { useAuth } from "@/hooks/useAuth"
import { isTechnical } from "@/lib/people"
import { queryKeys } from "@/lib/queries"

export const useChurch = () =>
  useQuery({
    queryKey: queryKeys.church,
    queryFn: fetchChurch,
    // The office may close on any day.
    staleTime: 60_000,
  })

/** The WhatsApp group shows the numbers of its people, so only who signed in may ask to join. */
export function useChurchGroup() {
  const { account } = useAuth()
  return useQuery({
    queryKey: queryKeys.churchGroup,
    queryFn: fetchChurchGroup,
    enabled: account !== null && !isTechnical(account),
  })
}
