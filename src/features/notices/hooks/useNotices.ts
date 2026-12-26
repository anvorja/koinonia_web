import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect } from "react"
import { fetchInbox, markNoticesRead } from "@/features/notices/api/notices"
import type { Inbox } from "@/features/notices/api/notices"
import { useAuth } from "@/hooks/useAuth"
import { queryKeys } from "@/lib/queries"

const EVERY_MINUTE = 60_000

export function useInbox() {
  const { status } = useAuth()
  return useQuery({
    queryKey: queryKeys.notices,
    queryFn: fetchInbox,
    enabled: status === "authenticated",
    // Only while the page is in front.
    refetchInterval: EVERY_MINUTE,
  })
}

/** Opening the list reads it. The new ones stay marked until the next time. */
export function useReadInbox() {
  const client = useQueryClient()
  const inbox = useInbox()
  const { mutate } = useMutation({
    mutationFn: markNoticesRead,
    onSuccess: async () => {
      // An answer from before the reading would bring the count back.
      await client.cancelQueries({ queryKey: queryKeys.notices })
      client.setQueryData<Inbox>(
        queryKeys.notices,
        (now) => now && { ...now, unread: 0 }
      )
    },
  })
  const newest =
    inbox.data && inbox.data.unread > 0
      ? inbox.data.notices[0]?.createdAt
      : undefined
  useEffect(() => {
    if (newest) mutate(newest)
  }, [newest, mutate])
  return inbox
}
