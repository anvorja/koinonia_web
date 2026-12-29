import { useState } from "react"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { leaveCompany } from "@/features/newcomers/api/newcomers"
import type { Company } from "@/features/newcomers/api/newcomers"
import { AskForm } from "@/features/newcomers/components/AskForm"
import {
  useCompany,
  useNewcomerChange,
} from "@/features/newcomers/hooks/useNewcomers"
import { channelLabels, listInterests } from "@/features/newcomers/labels"
import { useOwnData } from "@/features/people/hooks/usePeopleData"
import { ConsentChoice } from "@/features/privacy/components/ConsentChoice"
import { PolicyLink } from "@/features/privacy/components/PolicyLink"
import { usePrivacy } from "@/features/privacy/hooks/usePrivacy"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"

export function CompanyPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Te acompañamos"
        description="Si eres nuevo en la iglesia o vienes por primera vez, alguien del equipo de bienvenida puede acompañarte. Es voluntario y lo dejas cuando quieras."
      />
      <Own />
    </div>
  )
}

function Own() {
  const company = useCompany()
  const own = useOwnData()
  const privacy = usePrivacy()
  const queries = [company, own, privacy]
  const error = company.error ?? own.error ?? privacy.error
  if (error) {
    return (
      <ErrorNotice
        error={error}
        onRetry={() => void Promise.all(queries.map((each) => each.refetch()))}
      />
    )
  }
  if (company.data === undefined || !own.data || !privacy.data)
    return <p role="status">Cargando…</p>
  const phone = own.data.personal?.phone ?? ""
  if (company.data) return <Asked company={company.data} phone={phone} />
  const keeping = privacy.data.choices.find(
    ({ purpose }) => purpose === "PERSONAL_DATA"
  )
  if (keeping && keeping.status !== "GIVEN") {
    return (
      <div className="max-w-3xl space-y-4">
        <p>Para contactarte, primero danos permiso.</p>
        <ul className="panel px-5">
          <ConsentChoice privacy={privacy.data} choice={keeping} />
        </ul>
        <PolicyLink>Leer la política de datos</PolicyLink>
      </div>
    )
  }
  return <AskForm phone={phone} />
}

function Asked({ company, phone }: { company: Company; phone: string }) {
  const [changing, setChanging] = useState(false)
  const leave = useNewcomerChange(leaveCompany)
  if (changing) {
    return (
      <AskForm
        company={company}
        phone={phone}
        onClose={() => setChanging(false)}
      />
    )
  }
  return (
    <section className="max-w-3xl space-y-5 panel p-5">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold break-words">
          {company.waiting
            ? "Ya recibimos tu solicitud"
            : `Te acompaña ${company.companion ?? "alguien del equipo"}`}
        </h2>
        {company.waiting && (
          <p>Te avisamos cuando alguien del equipo pueda acompañarte.</p>
        )}
        {company.nextStep && (
          <p className="max-w-prose break-words whitespace-pre-line">
            <span className="font-medium">Próximo paso:</span>{" "}
            {company.nextStep}
          </p>
        )}
        <p>
          <span className="font-medium">Cómo te contactamos:</span>{" "}
          {channelLabels[company.channel]}
          {company.phone && `, ${company.phone}`}
        </p>
        {company.interests.length > 0 && (
          <p>
            <span className="font-medium">Te interesa:</span>{" "}
            {listInterests(company.interests)}
          </p>
        )}
        {company.message && (
          <p className="max-w-prose break-words whitespace-pre-line">
            <span className="font-medium">Tu mensaje:</span> {company.message}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={() => setChanging(true)}>
          Cambiar lo que pedí
        </Button>
        <ConfirmAction
          label="Ya no lo necesito"
          message="Borramos tu solicitud. Puedes volver a pedir que te acompañen cuando quieras."
          confirmLabel="Sí, borrarla"
          pendingLabel="Borrando…"
          change={leave}
          onConfirm={() => leave.mutate(undefined)}
        />
      </div>
    </section>
  )
}
