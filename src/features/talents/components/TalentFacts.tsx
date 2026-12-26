import { BadgeCheck } from "lucide-react"
import type { Talent } from "@/features/talents/api/talents"
import {
  canBeReviewed,
  kindLabels,
  offerLabels,
  talentCategoryLabels,
} from "@/features/talents/labels"

/** What someone says they can do, and whether the church saw a document. */
export function TalentFacts({ talent }: { talent: Talent }) {
  return (
    <div className="min-w-0 space-y-1">
      {talent.description && (
        <p className="break-words">{talent.description}</p>
      )}
      <p className="text-muted-foreground">
        {kindLabels[talent.kind]}. {talentCategoryLabels[talent.category]}.{" "}
        {offerLabels[talent.terms]}.
      </p>
      {talent.verified ? (
        <p className="flex items-start gap-2 font-medium text-secondary-foreground">
          <BadgeCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
          Documento revisado por la iglesia
        </p>
      ) : (
        canBeReviewed(talent) && (
          <p className="text-muted-foreground">
            Lo dice la persona. La iglesia no lo ha comprobado.
          </p>
        )
      )}
    </div>
  )
}
