import type { ReactNode } from "react"

/** The file does not explain itself: without this, nobody knows how to open it. */
export function CopyGuide() {
  return (
    <section className="max-w-3xl space-y-4">
      <h2 className="text-xl font-semibold">Cómo usar la copia</h2>
      <div className="space-y-5 panel px-5 py-5">
        <p>
          El archivo termina en <Code>.p7m</Code> y está cifrado. Se abre en el
          computador que tiene las claves de la iglesia, desde la carpeta{" "}
          <Code>respaldos</Code>.
        </p>
        <ol className="list-decimal space-y-3 pl-5 marker:text-muted-foreground">
          <li>
            Ábrelo con <Code>./abrir_copia.sh</Code> y la ruta del archivo.
            Muestra su huella digital, para compararla con la del historial, y
            comprueba que se puede restaurar.
          </li>
          <li>
            Para levantar una base nueva, cárgalo con{" "}
            <Code>respaldo_db_koinonia.sh push</Code> en una base vacía de
            PostgreSQL 17 o superior.{" "}
            <strong>Reemplaza lo que haya en esa base.</strong>
          </li>
        </ol>
        <p className="text-muted-foreground">
          La copia no incluye las contraseñas ni los códigos de 6 números, que
          guarda Amazon Cognito. Los comandos completos están en{" "}
          <Code>readme_respaldos.md</Code>, en esa misma carpeta.
        </p>
      </div>
    </section>
  )
}

const Code = ({ children }: { children: ReactNode }) => (
  <code className="rounded bg-muted px-1.5 py-0.5 text-sm break-words">
    {children}
  </code>
)
