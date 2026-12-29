import type { Risk } from "@/features/volunteers/api/volunteers"
import { riskLabels } from "@/features/volunteers/labels"

/** What someone needs to know before deciding. */
export function ServiceFacts({
  tasks,
  needs,
  schedule,
  place,
  risk,
}: {
  tasks: string
  needs: string | null
  schedule: string
  place: string
  risk: Risk
}) {
  return (
    <>
      <p className="max-w-prose break-words whitespace-pre-line">{tasks}</p>
      <p className="break-words">
        <span className="font-medium">Cuándo:</span> {schedule}
      </p>
      <p className="break-words">
        <span className="font-medium">Dónde:</span> {place}
      </p>
      {needs && (
        <p className="max-w-prose break-words whitespace-pre-line">
          <span className="font-medium">Qué se necesita:</span> {needs}
        </p>
      )}
      {risk !== "NONE" && (
        <p>
          <span className="font-medium">Tarea delicada:</span>{" "}
          {riskLabels[risk].toLowerCase()}. La autoriza un pastor.
        </p>
      )}
    </>
  )
}
