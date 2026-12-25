import { useNavigate } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { createText } from "@/features/publishing/api/welcome"
import { WelcomeTextForm } from "@/features/publishing/components/WelcomeTextForm"
import { WelcomeWriterOnly } from "@/features/publishing/components/WelcomeWriterOnly"
import { useLeaveWith } from "@/features/publishing/hooks/useDoneNotice"
import { useTextChange } from "@/features/publishing/hooks/usePublishing"

const list = "/administracion/primeros-pasos"

export function NewTextPage() {
  const create = useTextChange(createText)
  const leave = useLeaveWith(list)
  const navigate = useNavigate()
  return (
    <div className="space-y-8">
      <PageHeader title="Escribir un texto" />
      <WelcomeWriterOnly>
        <WelcomeTextForm
          pending={create.isPending}
          error={create.error}
          onEdit={create.reset}
          onCancel={() => leave()}
          onSubmit={(text) =>
            create.mutate(text, {
              onSuccess: ({ slug }) => void navigate(`${list}/${slug}`),
            })
          }
        />
      </WelcomeWriterOnly>
    </div>
  )
}
