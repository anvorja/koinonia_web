import { useMutation } from "@tanstack/react-query"
import { cn } from "cn"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { Button, buttonVariants } from "@/components/ui/button"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import { OfficeLinks } from "@/features/office/components/OfficeLinks"
import { useOffice } from "@/features/office/hooks/useOffice"
import { AccountError } from "@/features/profile/components/AccountError"
import { AccountSummary } from "@/features/profile/components/AccountSummary"
import { AppearanceSetting } from "@/features/profile/components/AppearanceSetting"
import { DeleteAccount } from "@/features/profile/components/DeleteAccount"
import { PasswordSetting } from "@/features/profile/components/PasswordSetting"
import { ProfileNameForm } from "@/features/profile/components/ProfileNameForm"
import { useAuth } from "@/hooks/useAuth"
import { useIsDesktop } from "@/hooks/useIsDesktop"
import { isTechnical } from "@/lib/people"

export function ProfilePage() {
  const { status, account, email, error, retry, signIn, signOut } = useAuth()
  const { sections } = useOffice()
  const technical = isTechnical(account)
  const desktop = useIsDesktop()
  const leave = useMutation({ mutationFn: signOut })
  return (
    <div className="space-y-10">
      <PageHeader title="Perfil" />
      <SecondFactorNotice />
      <div className="grid items-start gap-12 xl:grid-cols-2 xl:gap-x-16">
        <div className="space-y-12">
          {status === "error" && error && (
            <AccountError error={error} onRetry={retry} />
          )}
          {status === "authenticated" && (
            <section className="space-y-4">
              <h2 className="text-xl font-semibold">Tu nombre</h2>
              <ProfileNameForm />
            </section>
          )}
          {account && <AccountSummary account={account} email={email} />}
          {account && (
            <section className="space-y-4">
              <h2 className="text-xl font-semibold">
                {technical
                  ? "Seguridad de tu cuenta"
                  : "Tus datos y tu privacidad"}
              </h2>
              <p className="max-w-prose">
                {technical
                  ? "Con esta cuenta cuidas la comunidad, pero no apareces ni participas."
                  : "Mira lo que la iglesia tiene de ti y decide quién lo ve."}
              </p>
              <div className="flex flex-wrap gap-3">
                {!technical && (
                  <>
                    <Link
                      to="/perfil/datos"
                      className={cn(buttonVariants({ variant: "outline" }))}
                    >
                      Tus datos
                    </Link>
                    <Link
                      to="/perfil/talentos"
                      className={cn(buttonVariants({ variant: "outline" }))}
                    >
                      Tus talentos
                    </Link>
                    <Link
                      to="/perfil/familia"
                      className={cn(buttonVariants({ variant: "outline" }))}
                    >
                      Familia y hogar
                    </Link>
                    <Link
                      to="/perfil/visitas"
                      className={cn(buttonVariants({ variant: "outline" }))}
                    >
                      Visitas
                    </Link>
                    <Link
                      to="/perfil/acompanamiento"
                      className={cn(buttonVariants({ variant: "outline" }))}
                    >
                      Acompañamiento en casa
                    </Link>
                    <Link
                      to="/perfil/privacidad"
                      className={cn(buttonVariants({ variant: "outline" }))}
                    >
                      Privacidad
                    </Link>
                  </>
                )}
                <Link
                  to="/perfil/seguridad"
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Seguridad
                </Link>
              </div>
            </section>
          )}
          {account && <PasswordSetting email={email} />}
          {account &&
            !technical &&
            !account.communityAccess &&
            !account.secondFactorNeeded && (
              <section className="space-y-4">
                <h2 className="text-xl font-semibold">Invitación</h2>
                <p className="max-w-prose">
                  Si la iglesia te dio un código, úsalo para verificar tu
                  cuenta.
                </p>
                <Link
                  to="/invitacion"
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Usar una invitación
                </Link>
              </section>
            )}
          {sections.length > 0 && !desktop && (
            <section className="space-y-4">
              <h2 className="text-xl font-semibold">Administración</h2>
              <OfficeLinks />
            </section>
          )}
        </div>
        <div className="space-y-12">
          {account && (
            <section className="space-y-4">
              <h2 className="text-xl font-semibold">Ayuda</h2>
              <p className="max-w-prose">
                Paso a paso, lo que puedes hacer con tu cuenta y tus roles.
              </p>
              <Link
                to="/perfil/manual"
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                Manual de usuario
              </Link>
            </section>
          )}
          <AppearanceSetting />
          {status === "anonymous" && (
            <section className="space-y-4">
              <p className="max-w-prose">
                Ingresa para guardar tu nombre y ver lo que es para ti.
              </p>
              <Button variant="go" onClick={signIn}>
                Ingresar
              </Button>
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
          {account && !technical && <DeleteAccount />}
        </div>
      </div>
    </div>
  )
}
