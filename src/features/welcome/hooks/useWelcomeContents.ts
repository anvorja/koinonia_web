import { useQuery } from "@tanstack/react-query"
import { fetchWelcomeContents } from "@/features/welcome/api/contents"
import { queryKeys } from "@/lib/queries"

export const useWelcomeContents = () =>
  useQuery({ queryKey: queryKeys.welcome, queryFn: fetchWelcomeContents })
