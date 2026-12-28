import type {
  Membership,
  OfficialRecord,
  PersonFile,
} from "@/features/people/api/people"
import { request } from "@/lib/api"
import type { Role } from "@/lib/roles"

/** The same file is reached by the account of the person or by its own id. */
export type FileRef = { accountId: string } | { recordId: string }

export type RecordDraft = Omit<
  OfficialRecord,
  "reviewed" | "figures" | "version"
> & { version: number; note: string }

/** What the person declared and someone compared, one by one. */
export type Checked =
  "LEGAL_NAME" | "BIRTH_DATE" | "MEMBERSHIP" | "ATTENDING_SINCE" | "BAPTISM"

export type CheckedDraft = RecordDraft & { confirmed?: Checked[] }

export type FoundRecords = {
  total: number
  pageSize: number
  items: {
    id: string
    legalName: string
    membership: Membership
    campus: string | null
    sourceCode: string | null
    hasAccount: boolean
    roles: Role[]
  }[]
}

export type GivenAccess = {
  recordId: string
  name: string | null
  email: string | null
  /** Only in this answer: it cannot be read again. */
  temporaryPassword: string | null
  /** From then on it does not work, unless the person already changed it. */
  expiresAt: string | null
  problem: string | null
}

const records = "/api/v1/admin/records"

const pathOf = (file: FileRef) =>
  "recordId" in file
    ? `${records}/${encodeURIComponent(file.recordId)}`
    : `/api/v1/admin/accounts/${encodeURIComponent(file.accountId)}/record`

export const fetchPersonFile = (file: FileRef) =>
  request<PersonFile>(pathOf(file))

export const saveRecord = ({
  file,
  draft,
}: {
  file: FileRef
  draft: RecordDraft
}) => request<null>(pathOf(file), { method: "PUT", body: draft })

export const createRecord = (body: RecordDraft & { anyway: boolean }) =>
  request<{ id: string }>(records, { method: "POST", body })

export const searchRecords = (name: string, page: number) =>
  request<FoundRecords>(
    `${records}?${new URLSearchParams({ name, page: String(page) })}`
  )

/** Whether the person already chose their own password; false also while they have no account. */
export const fetchAccess = (recordId: string) =>
  request<{ ownPassword: boolean }>(
    `${records}/${encodeURIComponent(recordId)}/access`
  )

export const giveAccess = (recordIds: string[]) =>
  request<GivenAccess[]>("/api/v1/admin/record-accesses", {
    method: "POST",
    body: { recordIds },
  })
