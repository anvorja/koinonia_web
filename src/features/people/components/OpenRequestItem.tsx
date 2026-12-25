import { useState } from "react"
import type { FormEvent } from "react"
import { cn } from "cn"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { Button, buttonVariants } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import { answerRequest } from "@/features/people/api/people"
import type { OpenRequest } from "@/features/people/api/people"
import { useOfficeChange } from "@/features/people/hooks/usePeopleData"
import { dayOf, formatDate } from "@/lib/dates"

const kinds = {
  CORRECTION: "Pide una corrección",
  DELETION: "Pide borrar sus datos",
}

export function OpenRequestItem({ request }: { request: OpenRequest }) {
  const [accepted, setAccepted] = useState<boolean | null>(null)
  const [answer, setAnswer] = useState("")
  const send = useOfficeChange(answerRequest)
  const name = request.displayName ?? "Sin nombre"
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (accepted !== null && !send.isPending)
      send.mutate({ id: request.id, accepted, answer })
  }
  return (
    <li className="space-y-4 py-5 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:space-y-0 lg:gap-x-10">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold break-words">{name}</h2>
        <p className="text-muted-foreground">
          Código {request.code}. {kinds[request.kind]} desde el{" "}
          {formatDate(dayOf(request.createdAt))}.
        </p>
        <p className="max-w-prose break-words">{request.message}</p>
      </div>
      {accepted === null ? (
        <div className="flex flex-wrap gap-3">
          <Link
            to={`/administracion/personas/${request.accountId}`}
            aria-label={`Ver la ficha de ${name}`}
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Ver ficha
          </Link>
          <Button variant="outline" onClick={() => setAccepted(true)}>
            Aceptar
          </Button>
          <Button variant="outline" onClick={() => setAccepted(false)}>
            No aceptar
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4 lg:w-96">
          <LabeledTextarea
            label={accepted ? "¿Qué se hizo?" : "¿Por qué no se acepta?"}
            autoFocus
            maxLength={500}
            value={answer}
            help={
              accepted
                ? "La persona lo leerá. Aceptar no cambia la ficha: haz primero el cambio."
                : "La persona lo leerá."
            }
            onChange={(event) => {
              setAnswer(event.target.value)
              send.reset()
            }}
          />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={send.isPending}>
              {send.isPending ? "Enviando…" : "Responder"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAccepted(null)}
            >
              Volver
            </Button>
          </div>
          <FormResult error={send.error} />
        </form>
      )}
    </li>
  )
}
