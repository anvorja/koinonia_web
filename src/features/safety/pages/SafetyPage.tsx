import { cn } from "cn"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { buttonVariants } from "@/components/ui/button"
import { DoneNotice } from "@/features/publishing/components/DoneNotice"
import { BlockedPeople } from "@/features/safety/components/BlockedPeople"
import { OwnReports } from "@/features/safety/components/OwnReports"

export function SafetyPage() {
  return (
    <div className="space-y-12">
      <PageHeader
        title="Seguridad"
        description="Cuéntale a la iglesia lo que te preocupa y decide a quién mantener lejos."
        actions={
          <Link
            to="/perfil/seguridad/denunciar"
            className={cn(buttonVariants())}
          >
            Hacer una denuncia
          </Link>
        }
      />
      <DoneNotice />
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Tus denuncias</h2>
        <OwnReports />
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Personas bloqueadas</h2>
        <p className="max-w-prose text-muted-foreground">
          Ninguna de las dos ve el perfil de la otra. No les avisamos. Para
          bloquear a alguien, abre su perfil.
        </p>
        <BlockedPeople />
      </section>
    </div>
  )
}
