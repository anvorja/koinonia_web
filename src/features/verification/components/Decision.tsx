import { useState } from "react"
import { useNavigate } from "react-router"
import { Button } from "@/components/ui/button"
import { useOfficeChange } from "@/features/people/hooks/usePeopleData"
import type { RecordDraft } from "@/features/records/api/records"
import { RecordForm } from "@/features/records/components/RecordForm"
import {
  joinRecord,
  registerPerson,
  rejectDeclaration,
} from "@/features/verification/api/declarations"
import type { Review } from "@/features/verification/api/declarations"
import { JoinRecord } from "@/features/verification/components/JoinRecord"
import type { Chosen } from "@/features/verification/components/JoinRecord"
import { SupportForm } from "@/features/verification/components/SupportForm"
import { ApiError } from "@/lib/api"

type Step = Chosen | "new" | "reject" | null

export function Decision({
  accountId,
  review,
}: {
  accountId: string
  review: Review
}) {
  const [step, setStep] = useState<Step>(null)
  const back = () => setStep(null)
  const { declaration, similar } = review
  const answer = { accountId, version: declaration.version }
  if (step === "reject") return <Reject {...answer} onCancel={back} />
  if (step === "new") return <Register {...answer} {...{ review, back }} />
  if (step) return <Join {...answer} chosen={step} onCancel={back} />
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">¿Ya tiene una ficha?</h2>
        <JoinRecord similar={similar} onChoose={setStep} />
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Si no la tiene</h2>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => setStep("new")}>Crear una ficha nueva</Button>
          <Button variant="outline" onClick={() => setStep("reject")}>
            No aceptar
          </Button>
        </div>
      </section>
    </div>
  )
}

type Answer = { accountId: string; version: number }

function Join({
  chosen,
  onCancel,
  ...answer
}: Answer & { chosen: Chosen; onCancel: () => void }) {
  const navigate = useNavigate()
  const join = useOfficeChange(joinRecord)
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold break-words">
        Unir la cuenta a la ficha de {chosen.name}
      </h2>
      <p className="max-w-prose">
        Esta cuenta quedará verificada y verá esa ficha. Los datos de la ficha
        no cambian. Solo si le falta la fecha de nacimiento, se guarda la que
        declaró: compárala antes con su documento.
      </p>
      <SupportForm
        label="¿Cómo confirmaste quién es?"
        help="Por ejemplo, «Vino a la oficina con su documento». Queda en el historial."
        sendLabel="Unir y verificar"
        pending={join.isPending}
        error={join.error}
        onEdit={join.reset}
        onSend={(note) =>
          join.mutate(
            { ...answer, recordId: chosen.id, note },
            {
              onSuccess: () =>
                void navigate(`/administracion/fichas/${chosen.id}`),
            }
          )
        }
        onCancel={onCancel}
      />
    </section>
  )
}

function Register({
  accountId,
  version,
  review,
  back,
}: Answer & { review: Review; back: () => void }) {
  const navigate = useNavigate()
  const register = useOfficeChange(registerPerson)
  const send = (draft: RecordDraft, anyway: boolean) =>
    register.mutate(
      { ...draft, accountId, version, anyway },
      {
        onSuccess: () => void navigate(`/administracion/personas/${accountId}`),
      }
    )
  const repeated =
    register.error instanceof ApiError &&
    register.error.code === "POSSIBLE_DUPLICATE"
  const { legalName, birthDate, attendingSince } = review.declaration
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Crear una ficha nueva</h2>
      <p className="max-w-prose">
        Compara lo que declaró con su documento o con el registro de la iglesia,
        y corrige lo que haga falta. Al guardar, la cuenta queda verificada.
      </p>
      <div className="lg:rounded-2xl lg:bg-card lg:p-8">
        <RecordForm
          record={null}
          suggested={{ legalName, birthDate, attendingSince }}
          pending={register.isPending}
          error={register.error}
          onEdit={register.reset}
          onSubmit={(draft) => send(draft, false)}
          onAnyway={repeated ? (draft) => send(draft, true) : undefined}
          onCancel={back}
        />
      </div>
    </section>
  )
}

function Reject({ onCancel, ...answer }: Answer & { onCancel: () => void }) {
  const navigate = useNavigate()
  const reject = useOfficeChange(rejectDeclaration)
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">No aceptar</h2>
      <SupportForm
        label="¿Por qué no se acepta?"
        help="La persona lo leerá, y podrá corregir y enviar de nuevo."
        sendLabel="Responder"
        pending={reject.isPending}
        error={reject.error}
        onEdit={reject.reset}
        onSend={(reason) =>
          reject.mutate(
            { ...answer, reason },
            { onSuccess: () => void navigate("/administracion/verificaciones") }
          )
        }
        onCancel={onCancel}
      />
    </section>
  )
}
