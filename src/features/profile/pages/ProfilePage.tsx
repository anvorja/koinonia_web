import { useMutation } from "@tanstack/react-query"
import { PageHeader } from "@/components/PageHeader"
import { Button } from "@/components/ui/button"
import { AppearanceSetting } from "@/features/profile/components/AppearanceSetting"
import { ProfileNameForm } from "@/features/profile/components/ProfileNameForm"
import { useAuth } from "@/hooks/useAuth"

export function ProfilePage() {
  const { status, signIn, signOut } = useAuth()
  const leave = useMutation({ mutationFn: signOut })
  return (
    <div className="space-y-12">
      <PageHeader title="Perfil" />
      {status === "authenticated" && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Tu nombre</h2>
          <ProfileNameForm />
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
