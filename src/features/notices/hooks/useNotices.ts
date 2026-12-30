import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect } from "react"
import {
  chooseNotices,
  fetchInbox,
  fetchNoticeChoices,
  markNoticesRead,
} from "@/features/notices/api/notices"
import type { Inbox, NoticeChoice } from "@/features/notices/api/notices"
import { useAuth } from "@/hooks/useAuth"
import { queryKeys } from "@/lib/queries"

const EVERY_FIFTEEN_SECONDS = 15_000

export function useInbox() {
  const { status } = useAuth()
  return useQuery({
    queryKey: queryKeys.notices,
    queryFn: fetchInbox,
    enabled: status === "authenticated",
    // Only while the page is in front.
    refetchInterval: EVERY_FIFTEEN_SECONDS,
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

export const useNoticeChoices = () =>
  useQuery({ queryKey: queryKeys.noticeChoices, queryFn: fetchNoticeChoices })

export function useChooseNotices() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: chooseNotices,
    onSuccess: async (_, { topic, on }) => {
      // An answer from before the change would bring the old choice back.
      await client.cancelQueries({ queryKey: queryKeys.noticeChoices })
      client.setQueryData<NoticeChoice[]>(queryKeys.noticeChoices, (now) =>
        now?.map((each) => (each.topic === topic ? { ...each, on } : each))
      )
    },
  })
}
