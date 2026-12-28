import { useState } from "react"
import { Link } from "react-router"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { ConsentChoice } from "@/features/privacy/components/ConsentChoice"
import { PolicyLink } from "@/features/privacy/components/PolicyLink"
import { usePrivacy } from "@/features/privacy/hooks/usePrivacy"
import type { Declaration } from "@/features/verification/api/declarations"
import { DeclarationForm } from "@/features/verification/components/DeclarationForm"
import {
  useOwnDeclaration,
  useWithdrawDeclaration,
} from "@/features/verification/hooks/useDeclarations"
import { useAuth } from "@/hooks/useAuth"
import { dayOf, formatDate } from "@/lib/dates"

export function DeclarePage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Verificar tu cuenta"
        description="Cuéntanos quién eres. La oficina de la iglesia lo confirma y te abre la comunidad."
      />
      {account?.communityAccess ? (
        <p className="max-w-prose">
          Tu cuenta ya está verificada. Mira{" "}
          <Link
            to="/perfil/datos"
            className="font-semibold text-secondary-foreground underline underline-offset-4"
          >
            los datos que lleva la iglesia
          </Link>
          .
        </p>
      ) : (
        <Declare />
      )}
    </div>
  )
}

function Declare() {
  const own = useOwnDeclaration()
  const privacy = usePrivacy()
  const error = own.error ?? privacy.error
  const [editing, setEditing] = useState(false)
  if (error) {
    return (
      <ErrorNotice
        error={error}
        onRetry={() => void Promise.all([own.refetch(), privacy.refetch()])}
      />
    )
  }
  if (!own.data || !privacy.data) return <p role="status">Cargando…</p>
  const keeping = privacy.data.choices.find(
    ({ purpose }) => purpose === "PERSONAL_DATA"
  )
  if (keeping && keeping.status !== "GIVEN") {
    return (
      <section className="space-y-4">
        <p className="max-w-prose">
          Para recibir tus datos, primero necesitamos tu permiso. Si prefieres
          no enviarlos por aquí, acércate a la oficina de la iglesia.
        </p>
        <ul className="max-w-2xl rounded-2xl bg-card px-5">
          <ConsentChoice privacy={privacy.data} choice={keeping} />
        </ul>
        <PolicyLink>Leer la política de datos</PolicyLink>
      </section>
    )
  }
  const { declaration } = own.data
  if (declaration?.status === "OPEN" && !editing)
    return <Sent sent={declaration} onEdit={() => setEditing(true)} />
  return (
    <div className="space-y-6">
      {declaration?.status === "REJECTED" && (
        <section className="max-w-2xl space-y-2 rounded-2xl bg-secondary p-6">
          <h2 className="text-xl font-semibold">
            Todavía no pudimos confirmar tu cuenta
          </h2>
          <p className="break-words">{declaration.answer}</p>
          <p>Corrige lo que haga falta y envíalo de nuevo.</p>
        </section>
      )}
      <DeclarationForm
        sent={declaration}
        onSent={() => setEditing(false)}
        onCancel={editing ? () => setEditing(false) : undefined}
      />
    </div>
  )
}

function Sent({ sent, onEdit }: { sent: Declaration; onEdit: () => void }) {
  const [asking, setAsking] = useState(false)
  const withdraw = useWithdrawDeclaration()
  return (
    <section
      role="status"
      className="max-w-2xl space-y-4 rounded-2xl bg-secondary p-6"
    >
      <h2 className="text-xl font-semibold">Recibimos tus datos</h2>
      <p>
        Los enviaste el {formatDate(dayOf(sent.sentAt))} a nombre de{" "}
        <span className="font-semibold break-words">{sent.legalName}</span>. La
        oficina los revisa en orden de llegada.
      </p>
      <p>
        Mientras no te respondan, puedes corregirlos sin perder tu turno. Cuando
        lo hagan, te llegará un aviso a la campana y verás aquí la respuesta.
      </p>
      {asking ? (
        <ConfirmPanel
          label="Retirar la solicitud"
          message="Borraremos lo que enviaste. Podrás enviarlo de nuevo cuando quieras."
          confirmLabel="Borrar y retirar"
          pendingLabel="Borrando…"
          pending={withdraw.isPending}
          onConfirm={() => withdraw.mutate()}
          onCancel={() => setAsking(false)}
        />
      ) : (
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={onEdit}>
            Corregir mis datos
          </Button>
          <Button variant="outline" onClick={() => setAsking(true)}>
            Retirar la solicitud
          </Button>
        </div>
      )}
      <FormResult error={withdraw.error} />
    </section>
  )
}
