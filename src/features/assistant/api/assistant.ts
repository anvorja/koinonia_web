import { request } from "@/lib/api"

export type AssistantModel = "CLAUDE_HAIKU" | "DEEPSEEK_FLASH"

export type SentQuestion = {
  id: string
  text: string
  /** Null while nobody has answered. */
  answer: string | null
  createdAt: string
}

export type Assistant = {
  /** What is missing before asking. */
  need: "CLOSED" | "CONSENT" | null
  /** The model that answers now, and the company that runs it. */
  title: string
  company: string
  /** Null when the assistant is not paused for this person. */
  pausedUntil: string | null
  requests: SentQuestion[]
}

export type Answer = {
  /** Only what the server says may be sent to a person: UNKNOWN. */
  kind: "ANSWERED" | "UNKNOWN" | "DANGER" | "ADVICE" | "UNCLEAR" | "OUTSIDE"
  text: string
  source: string | null
}

export type ReceivedQuestion = SentQuestion & {
  name: string | null
  version: number
}

export type AssistantSettings = {
  open: boolean
  model: AssistantModel
  /** The most that a month may cost. */
  dollars: number
  /** Whether the super administrator asks without limits of their own. */
  testing: boolean
  version: number
}

export type SpendDay = {
  day: string
  model: AssistantModel
  questions: number
  useless: number
  read: number
  written: number
  cost: number
}

/** What was counted in a day. It never says who. */
export type DayTotal = { day: string; what: string; amount: number }

export type AssistantPanel = AssistantSettings & {
  policyReady: boolean
  /** In dollars, this month. */
  spent: number
  today: number
  level: "NORMAL" | "ALERT" | "ECONOMY" | "CLOSED"
  options: {
    model: AssistantModel
    company: string
    title: string
    ready: boolean
    balance: string | null
    /** Last letters of its key; null without one, or when it came with the server. */
    keyEnding: string | null
    keySince: string | null
  }[]
  days: SpendDay[]
  totals: DayTotal[]
  /** When «Poner en ceros» was used; null if never. */
  countedSince: string | null
}

export type Review = "PENDING" | "GOOD" | "WRONG"

/** What the super administrator asked in test mode, one day or one time. */
export type Trial = {
  id: string
  startedAt: string
  /** Null while the next question still goes here. */
  endedAt: string | null
  totals: { what: string; amount: number }[]
  cost: number
  reviewed: number
  wrong: number
}

export type TrialTurn = {
  id: string
  askedAt: string
  question: string
  /** Null when it was stopped, and then the answer says why. */
  kind: Answer["kind"] | null
  answer: string
  source: string | null
  counted: string[]
  companyMillis: number
  model: AssistantModel | null
  cost: number
  review: Review
  note: string | null
}

const mine = "/api/v1/me/assistant"
const office = "/api/v1/admin/assistant"

export const fetchAssistant = () => request<Assistant>(mine)

export const ask = (text: string) =>
  request<Answer>(`${mine}/questions`, { method: "POST", body: { text } })

export const sendToPerson = (text: string) =>
  request<void>(`${mine}/requests`, { method: "POST", body: { text } })

export const withdrawQuestion = (id: string) =>
  request<void>(`${mine}/requests/${id}`, { method: "DELETE" })

export const fetchQuestions = () =>
  request<ReceivedQuestion[]>(`${office}/requests`)

export const answerQuestion = ({
  id,
  ...body
}: {
  id: string
  answer: string
  version: number
}) => request<void>(`${office}/requests/${id}/answer`, { method: "POST", body })

export const fetchPanel = () => request<AssistantPanel>(office)

/** The key only travels to the server. Nobody can read it back. */
export const putKey = (body: { model: AssistantModel; key: string }) =>
  request<void>(`${office}/key`, { method: "PUT", body })

export const removeKey = (model: AssistantModel) =>
  request<void>(`${office}/key/removal`, { method: "POST", body: { model } })

/** Null when the company never says it. */
export const fetchBalance = (model: AssistantModel) =>
  request<{ balance: string | null }>(`${office}/balance?model=${model}`)

export const saveSettings = (settings: AssistantSettings) =>
  request<void>(office, { method: "PUT", body: settings })

/** The money, the limits and the pauses go on as they were. */
export const restartTotals = () =>
  request<void>(`${office}/totals/restart`, { method: "POST" })

export const fetchTrials = () => request<Trial[]>(`${office}/trials`)

export const fetchTrial = (id: string) =>
  request<{ trial: Trial; turns: TrialTurn[] }>(`${office}/trials/${id}`)

/** The next question starts another one. */
export const finishTrial = () =>
  request<void>(`${office}/trials/closure`, { method: "POST" })

export const reviewTurn = ({
  id,
  ...body
}: {
  id: string
  review: Review
  note: string | null
}) => request<void>(`${office}/trials/turns/${id}`, { method: "PUT", body })

export const eraseTrial = (id: string) =>
  request<void>(`${office}/trials/${id}`, { method: "DELETE" })
