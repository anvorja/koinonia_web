import { useNavigate } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { useOfficeChange } from "@/features/people/hooks/usePeopleData"
import { createRecord } from "@/features/records/api/records"
import type { RecordDraft } from "@/features/records/api/records"
import { OfficeOnly } from "@/features/records/components/OfficeOnly"
import { RecordForm } from "@/features/records/components/RecordForm"
import { ApiError } from "@/lib/api"

export function NewRecordPage() {
  const navigate = useNavigate()
  const create = useOfficeChange(createRecord)
  const send = (draft: RecordDraft, anyway: boolean) =>
    create.mutate(
      { ...draft, anyway },
      {
        onSuccess: ({ id }) =>
          void navigate(`/administracion/fichas/${id}`, { replace: true }),
      }
    )
  const repeated =
    create.error instanceof ApiError &&
    create.error.code === "POSSIBLE_DUPLICATE"
  return (
    <div className="space-y-10">
      <PageHeader
        title="Registrar una persona"
        description="Escribe solo lo que la persona o un documento confirmó. Lo demás puede quedar vacío."
      />
      <OfficeOnly>
        <div className="lg:rounded-2xl lg:bg-card lg:p-8">
          <RecordForm
            record={null}
            pending={create.isPending}
            error={create.error}
            onEdit={create.reset}
            onSubmit={(draft) => send(draft, false)}
            onAnyway={repeated ? (draft) => send(draft, true) : undefined}
            onCancel={() => void navigate("/administracion/fichas")}
          />
        </div>
      </OfficeOnly>
    </div>
  )
}
