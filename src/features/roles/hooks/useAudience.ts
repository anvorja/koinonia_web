import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { fetchAudience, saveAudience } from "@/features/roles/api/roles"
import { queryKeys } from "@/lib/queries"

export const useAudience = () =>
  useQuery({ queryKey: queryKeys.audience, queryFn: fetchAudience })

export function useAudienceChange() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: saveAudience,
    onSuccess: (saved) => client.setQueryData(queryKeys.audience, saved),
  })
}
