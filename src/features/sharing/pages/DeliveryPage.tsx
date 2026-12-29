import type { ReactNode } from "react"
import { useParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import type { Delivery } from "@/features/sharing/api/store"
import { useDelivery } from "@/features/sharing/hooks/useStore"
import { amountOf, nameOf } from "@/features/sharing/storeLabels"
import { dayOf, formatDate } from "@/lib/dates"

/** What is printed and signed. It never says who gave nor who asked for help. */
export function DeliveryPage() {
  const { id = "" } = useParams()
  const { data, error, refetch } = useDelivery(id)
  return (
    <div className="space-y-8">
      <PageHeader
        title="Acta de entrega"
        actions={
          data && (
            <Button variant="go" onClick={() => window.print()}>
              Imprimir
            </Button>
          )
        }
      />
      {error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : data ? (
        <Sheet delivery={data} />
      ) : (
        <p role="status">Cargando…</p>
      )}
    </div>
  )
}

function Sheet({ delivery }: { delivery: Delivery }) {
  const outside = delivery.kind === "INSTITUTION"
  return (
    <article className="print-sheet max-w-3xl space-y-8 panel p-6 md:p-10">
      <header className="space-y-1">
        <p>Primera Iglesia Bautista de Cali</p>
        <h2 className="text-2xl font-bold">
          {outside
            ? `Acta de entrega de donaciones ${delivery.number}`
            : "Entrega dentro de la iglesia"}
        </h2>
        <p>{formatDate(dayOf(delivery.createdAt))}</p>
      </header>
      <dl className="grid gap-4 sm:grid-cols-2">
        <Datum label={outside ? "Institución que recibe" : "Para qué fue"}>
          {delivery.destination}
        </Datum>
        {outside && (
          <Datum label="Persona que recibe">
            {delivery.recipient}, {delivery.role}
          </Datum>
        )}
        <Datum label="Entrega por la iglesia">
          {delivery.who ?? "Sin nombre"}
        </Datum>
      </dl>
      <table className="w-full text-left">
        <thead>
          <tr className="border-b-2">
            <th scope="col" className="py-2 pr-4">
              Qué
            </th>
            <th scope="col" className="py-2 pr-4">
              Vence
            </th>
            <th scope="col" className="py-2 text-right">
              Cantidad
            </th>
          </tr>
        </thead>
        <tbody>
          {delivery.lines.map((line, index) => (
            <tr key={index} className="break-inside-avoid border-b">
              <td className="py-2 pr-4 break-words">{nameOf(line)}</td>
              <td className="py-2 pr-4">
                {line.expiresOn ? formatDate(line.expiresOn) : "No aplica"}
              </td>
              <td className="py-2 text-right tabular-nums">
                {amountOf(line.measure, line.quantity)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {outside && (
        <div className="grid break-inside-avoid gap-x-10 gap-y-16 pt-16 sm:grid-cols-2">
          <p className="border-t pt-2">Firma de quien entrega</p>
          <p className="border-t pt-2">Firma de quien recibe</p>
        </div>
      )}
    </article>
  )
}

function Datum({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium break-words">{children}</dd>
    </div>
  )
}
