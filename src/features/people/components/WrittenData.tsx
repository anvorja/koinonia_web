import type { PersonalData } from "@/features/people/api/people"
import { EditableFacts } from "@/features/people/components/EditableFacts"
import { PersonalDataForm } from "@/features/people/components/PersonalDataForm"
import { personalRows } from "@/features/people/labels"

/** What the person wrote. */
export function WrittenData({ saved }: { saved: PersonalData | null }) {
  const rows = personalRows(saved)
  return (
    <EditableFacts
      rows={rows}
      empty="No has escrito ningún dato."
      editLabel="Editar mis datos"
      startEditing={rows.length === 0}
      form={(close) => (
        <PersonalDataForm
          saved={saved}
          onSaved={() => close(true)}
          onCancel={rows.length > 0 ? () => close(false) : undefined}
        />
      )}
    />
  )
}
