import { cn } from "cn"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button, buttonVariants } from "@/components/ui/button"
import { AcceptInvitationForm } from "@/features/invitations/components/AcceptInvitationForm"
import { useInvitationCode } from "@/features/invitations/hooks/useInvitationCode"
import { useAcceptInvitation } from "@/features/invitations/hooks/useInvitations"
import { keepCode } from "@/features/invitations/pendingCode"
import { useAuth } from "@/hooks/useAuth"

export function InvitationPage() {
  const { status, account, error, retry, signIn } = useAuth()
  const [code, setCode] = useInvitationCode()
  const accept = useAcceptInvitation()

  if (status === "error" && error) {
    return <ErrorNotice error={error} onRetry={retry} />
  }
  if (status === "loading") return <p role="status">Cargando…</p>
  if (status === "anonymous") {
    return (
      <div className="space-y-8">
        <PageHeader
          title="Te invitaron a la comunidad"
          description="Ingresa o crea tu cuenta. Al volver, seguimos con tu invitación."
        />
        <Button
          onClick={() => {
            if (code) keepCode(code)
            signIn()
          }}
        >
          Continuar
        </Button>
      </div>
    )
  }
  if (account?.communityAccess) {
    return (
      <div className="space-y-8">
        <PageHeader
          title={
            accept.isSuccess
              ? "Ya eres parte de la comunidad"
              : "Tu cuenta ya está verificada"
          }
          description="Puedes ver los encuentros que son solo para la comunidad."
        />
        <Link to="/agenda" className={cn(buttonVariants())}>
          Ver la agenda
        </Link>
      </div>
    )
  }
  return (
    <div className="space-y-8">
      <PageHeader
        title="Usar una invitación"
        description="La iglesia te la dio porque te conoce. Con ella tu cuenta queda verificada."
      />
      <AcceptInvitationForm
        code={code}
        onCodeChange={setCode}
        accept={accept}
      />
    </div>
  )
}
