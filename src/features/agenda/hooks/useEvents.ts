import { useQuery } from "@tanstack/react-query"
import { fetchEvents } from "@/features/agenda/api/events"
import { queryKeys } from "@/lib/queries"

export const useEvents = () =>
  useQuery({ queryKey: queryKeys.events, queryFn: fetchEvents })
