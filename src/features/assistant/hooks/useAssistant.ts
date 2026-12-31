import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  ask,
  fetchAssistant,
  fetchBalance,
  fetchPanel,
  fetchQuestions,
  fetchTrial,
  fetchTrials,
} from "@/features/assistant/api/assistant"
import type { Answer } from "@/features/assistant/api/assistant"
import { queryKeys } from "@/lib/queries"

export const useAssistant = () =>
  useQuery({
    queryKey: [...queryKeys.assistant, "mine"],
    queryFn: fetchAssistant,
  })

export const useQuestions = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.assistant, "questions"],
    queryFn: fetchQuestions,
    enabled,
  })

const EVERY_HALF_MINUTE = 30_000

/** Read again by itself, only with the page in front. */
export const useAssistantPanel = () =>
  useQuery({
    queryKey: [...queryKeys.assistant, "panel"],
    queryFn: fetchPanel,
    refetchInterval: EVERY_HALF_MINUTE,
  })

export const useTrials = () =>
  useQuery({
    queryKey: [...queryKeys.assistant, "trials"],
    queryFn: fetchTrials,
  })

export const useTrial = (id: string) =>
  useQuery({
    queryKey: [...queryKeys.assistant, "trials", id],
    queryFn: () => fetchTrial(id),
  })

/** Asked only on demand, for any company with a key. */
export const useBalance = () => useMutation({ mutationFn: fetchBalance })

/** Any answer, good or bad, may mean that the screen is out of date. */
export function useAssistantChange<I, O>(change: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () =>
      client.invalidateQueries({ queryKey: queryKeys.assistant }),
  })
}

export type Turn = { id: number; question: string; answer: Answer }

/** What was asked since the page opened. Nobody keeps it: it is gone on leaving. */
export function useAsking() {
  const [turns, setTurns] = useState<Turn[]>([])
  const client = useQueryClient()
  const asking = useMutation({
    mutationFn: ask,
    onSuccess: (answer, question) =>
      setTurns((before) => [
        { id: before.length, question, answer },
        ...before,
      ]),
    // It may have been paused just now.
    onError: () => client.invalidateQueries({ queryKey: queryKeys.assistant }),
  })
  return { turns, asking }
}
