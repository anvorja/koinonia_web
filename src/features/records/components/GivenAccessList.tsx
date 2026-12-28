import { useMutation } from "@tanstack/react-query"
import { Copy } from "lucide-react"
import { useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import type { GivenAccess } from "@/features/records/api/records"
import { dayOf, formatDate } from "@/lib/dates"

/** The only time that these passwords are seen. */
export function GivenAccessList({
  given,
  onDone,
}: {
  given: GivenAccess[]
  onDone: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])
  const ready = given.filter((each) => each.temporaryPassword)
  const refused = given.filter((each) => each.problem)
  return (
    <div className="space-y-5 rounded-panel bg-secondary p-6">
      <h3
        ref={heading}
        tabIndex={-1}
        className="text-lg font-semibold outline-none"
      >
        {ready.length === 0
          ? "No se dio ningún acceso"
          : ready.length === 1
            ? "Una clave temporal lista"
            : `${ready.length} claves temporales listas`}
      </h3>
      {ready.length > 0 && (
        <>
          <p>
            Entrega cada una solo a esa persona, en privado. Al ingresar tendrá
            que elegir otra. Por seguridad no las volveremos a mostrar. Si se
            vence sin usarla, puedes darle otra desde su ficha.
          </p>
          <ul className="divide-y divide-foreground/15">
            {ready.map((each) => (
              <AccessItem key={each.recordId} access={each} />
            ))}
          </ul>
        </>
      )}
      {refused.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-semibold">Sin acceso todavía</h4>
          <ul className="space-y-2">
            {refused.map((each) => (
              <li key={each.recordId}>
                <span className="font-medium">
                  {each.name ?? "Ficha desconocida"}:
                </span>{" "}
                {each.problem}
              </li>
            ))}
          </ul>
        </div>
      )}
      <Button variant="outline" onClick={onDone}>
        {ready.length > 0 ? "Ya las anoté" : "Cerrar"}
      </Button>
    </div>
  )
}

function AccessItem({ access }: { access: GivenAccess }) {
  const copy = useMutation({
    mutationFn: () =>
      navigator.clipboard.writeText(
        `Correo: ${access.email}\nClave temporal: ${access.temporaryPassword}`
      ),
  })
  return (
    <li className="flex flex-wrap items-center justify-between gap-4 py-4">
      <div className="min-w-0">
        <p className="font-semibold break-words">{access.name}</p>
        <p className="break-all">{access.email}</p>
        <p className="font-mono text-lg">{access.temporaryPassword}</p>
        {access.expiresAt && (
          <p>Sirve hasta el {formatDate(dayOf(access.expiresAt))}.</p>
        )}
      </div>
      <Button
        variant="outline"
        aria-label={`Copiar el acceso de ${access.name}`}
        onClick={() => copy.mutate()}
      >
        <Copy aria-hidden />
        {copy.isSuccess ? "Copiado" : "Copiar"}
      </Button>
      {copy.isError && (
        <p role="alert" className="w-full">
          No pudimos copiarlo. Selecciona el texto.
        </p>
      )}
    </li>
  )
}
