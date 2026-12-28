import { GiveAccess } from "@/features/records/components/GiveAccess"
import { useAccess } from "@/features/records/hooks/useRecords"

/** How the person gets in: the office helps only until they choose their own password. */
export function PersonAccess({
  recordId,
  hasAccount,
}: {
  recordId: string
  hasAccount: boolean
}) {
  const { data: access, isPending } = useAccess(recordId)
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Acceso a Koinonía</h2>
      {isPending ? (
        <p role="status" className="text-muted-foreground">
          Consultando su acceso…
        </p>
      ) : access?.ownPassword ? (
        <>
          <p>Ya ingresa con su propia clave.</p>
          <Help>
            Nadie de la iglesia puede verla ni cambiarla. Si la olvida, la
            recupera desde la pantalla de ingreso, con un código que llega a su
            correo.
          </Help>
        </>
      ) : (
        <>
          {/* The same element before and after: it holds the password that is shown only once. */}
          <GiveAccess
            recordIds={[recordId]}
            label={hasAccount ? "Dar otra clave temporal" : "Dar acceso"}
            message={
              hasAccount
                ? "Solo sirve si la persona todavía no ha elegido su propia clave. La anterior dejará de funcionar."
                : "Crearemos su cuenta ya verificada, con una clave temporal que solo verás una vez."
            }
          />
          <Help>
            {hasAccount
              ? "Para quien todavía no ha entrado y perdió su clave temporal, o se le venció: dura 7 días. Al entrar, la persona elige una propia."
              : "Para quien no ha creado su cuenta. Te mostramos una clave temporal, se la entregas en privado y, al entrar, la persona elige una propia."}
          </Help>
        </>
      )}
    </section>
  )
}

function Help({ children }: { children: React.ReactNode }) {
  return <p className="max-w-prose text-sm text-muted-foreground">{children}</p>
}
