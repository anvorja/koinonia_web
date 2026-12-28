import { useState } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { askReview, deleteTalent } from "@/features/talents/api/talents"
import type { OwnTalent } from "@/features/talents/api/talents"
import { TalentForm } from "@/features/talents/components/TalentForm"
import { useTalentChange } from "@/features/talents/hooks/useTalents"
import {
  canBeReviewed,
  kindLabels,
  reviewLabels,
  talentCategoryLabels,
  termsLabels,
} from "@/features/talents/labels"

export function OwnTalentItem({ talent }: { talent: OwnTalent }) {
  const [editing, setEditing] = useState(false)
  const remove = useTalentChange(deleteTalent)
  const review = useTalentChange(askReview)
  if (editing) {
    return (
      <li className="py-5">
        <TalentForm talent={talent} onClose={() => setEditing(false)} />
      </li>
    )
  }
  const mayAsk =
    canBeReviewed(talent) &&
    (talent.review === "NONE" || talent.review === "REJECTED")
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold break-words">{talent.title}</h2>
        {talent.description && (
          <p className="max-w-prose break-words">{talent.description}</p>
        )}
        <p className="text-muted-foreground">
          {kindLabels[talent.kind]}. {talentCategoryLabels[talent.category]}.{" "}
          {termsLabels[talent.terms]}.
        </p>
        <p className="font-medium break-words empty:hidden">
          {reviewLabels[talent.review]}
          {talent.answer && `: ${talent.answer}`}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          aria-label={`Cambiar ${talent.title}`}
          onClick={() => setEditing(true)}
        >
          Cambiar
        </Button>
        {mayAsk && (
          <ConfirmAction
            label="Pedir comprobación"
            danger={false}
            message="La iglesia revisará el documento que lo demuestra, como un diploma o una tarjeta profesional. Llévalo a la secretaría. No guardamos copia."
            confirmLabel="Pedirla"
            pendingLabel="Enviando…"
            change={review}
            onConfirm={() => review.mutate(talent.id)}
          />
        )}
        <ConfirmAction
          label="Borrar"
          message={`Borraremos «${talent.title}» de tus talentos.`}
          confirmLabel="Sí, borrar"
          pendingLabel="Borrando…"
          change={remove}
          onConfirm={() => remove.mutate(talent.id)}
        />
      </div>
      <FormResult error={null} done={review.isSuccess && "Pedido enviado."} />
    </li>
  )
}
