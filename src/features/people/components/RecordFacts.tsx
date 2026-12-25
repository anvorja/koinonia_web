import type { OfficialRecord } from "@/features/people/api/people"
import { Facts } from "@/features/people/components/Facts"
import { recordRows } from "@/features/people/labels"

export const RecordFacts = ({ record }: { record: OfficialRecord }) => (
  <Facts rows={recordRows(record)} />
)
