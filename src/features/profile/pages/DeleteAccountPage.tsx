import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { buttonVariants } from "@/components/ui/button"

/** Public: the app stores ask for a page that explains it without the app. */
export function DeleteAccountPage() {
  return (
    <article className="space-y-8">
      <PageHeader
        title="Borrar tu cuenta de Koinonía"
        description="Puedes hacerlo cuando quieras, desde la web o desde la app."
      />
      <section className="max-w-prose space-y-3">
        <h2 className="text-xl font-semibold">Cómo se hace</h2>
        <ol className="list-decimal space-y-2 pl-6">
          <li>Ingresa y abre «Perfil».</li>
          <li>Baja hasta «Borrar mi cuenta» y púlsalo.</li>
          <li>Escribe BORRAR y confirma.</li>
        </ol>
        <Link to="/perfil" className={buttonVariants({ variant: "go" })}>
          Ir a Perfil
        </Link>
      </section>
      <section className="max-w-prose space-y-3">
        <h2 className="text-xl font-semibold">Qué se borra</h2>
        <p>
          Dejas de aparecer en ese momento. Tienes 30 días para recuperarla.
          Después se borran para siempre tu cuenta y lo que guardaste, y de las
          copias de seguridad en unos 7 días más.
        </p>
      </section>
      <section className="max-w-prose space-y-3">
        <h2 className="text-xl font-semibold">Qué conserva la iglesia</h2>
        <p>
          Solo lo que debe guardar un tiempo, como tu ficha oficial, las
          denuncias y la prueba de lo que autorizaste. La{" "}
          <Link to="/privacidad" className="font-medium underline">
            política de datos
          </Link>{" "}
          dice cuánto.
        </p>
      </section>
      <section className="max-w-prose space-y-3">
        <h2 className="text-xl font-semibold">Si no puedes ingresar</h2>
        <p>
          Escribe a la iglesia al correo que aparece en la política de datos y
          pide que borren tu cuenta. Primero comprobaremos que eres tú.
        </p>
      </section>
    </article>
  )
}
