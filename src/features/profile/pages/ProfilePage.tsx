import { useMutation } from "@tanstack/react-query"
import { cn } from "cn"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { Button, buttonVariants } from "@/components/ui/button"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import { AccountSummary } from "@/features/profile/components/AccountSummary"
import { AppearanceSetting } from "@/features/profile/components/AppearanceSetting"
import { ProfileNameForm } from "@/features/profile/components/ProfileNameForm"
import { useAuth } from "@/hooks/useAuth"
import { managedKinds } from "@/lib/scopes"

export function ProfilePage() {
  const { status, account, signIn, signOut } = useAuth()
  const leave = useMutation({ mutationFn: signOut })
  return (
    <div className="space-y-12">
      <PageHeader title="Perfil" />
      <SecondFactorNotice />
      {status === "authenticated" && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Tu nombre</h2>
          <ProfileNameForm />
        </section>
      )}
      {account && <AccountSummary account={account} />}
      {account && !account.communityAccess && !account.secondFactorNeeded && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Invitación</h2>
          <p className="max-w-prose">
            Si la iglesia te dio un código, úsalo para verificar tu cuenta.
          </p>
          <Link
            to="/invitacion"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Usar una invitación
          </Link>
        </section>
      )}
      {account &&
        (account.verifiesPeople || account.grantableRoles.length > 0) && (
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Administración</h2>
            <div className="flex flex-wrap gap-3">
              {account.verifiesPeople && (
                <Link
                  to="/administracion/invitaciones"
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Invitaciones
                </Link>
              )}
              {account.grantableRoles.length > 0 && (
                <Link
                  to="/administracion/roles"
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Personas y roles
                </Link>
              )}
              {managedKinds(account.grantableRoles).length > 0 && (
                <Link
                  to="/administracion/grupos"
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Grupos, ministerios y sectores
                </Link>
              )}
            </div>
          </section>
        )}
      <AppearanceSetting />
      {status === "anonymous" && (
        <section className="space-y-4">
          <p className="max-w-prose">
            Ingresa para guardar tu nombre y ver lo que es para ti.
          </p>
          <Button onClick={signIn}>Ingresar</Button>
        </section>
      )}
      {(status === "authenticated" || status === "error") && (
        <section className="space-y-3">
          <Button
            variant="outline"
            disabled={leave.isPending}
            onClick={() => leave.mutate()}
          >
            Cerrar sesión
          </Button>
          {leave.error && <p role="alert">{leave.error.message}</p>}
        </section>
      )}
    </div>
  )
}
