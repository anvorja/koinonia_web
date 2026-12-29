import { useState } from "react"
import type { FormEvent } from "react"
import { cn } from "cn"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { Button, buttonVariants } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import {
  cancelService,
  closeService,
} from "@/features/volunteers/api/volunteers"
import type {
  Ministry,
  OrganizedService,
} from "@/features/volunteers/api/volunteers"
import { ServiceFacts } from "@/features/volunteers/components/ServiceFacts"
import { ServiceForm } from "@/features/volunteers/components/ServiceForm"
import { useVolunteerChange } from "@/features/volunteers/hooks/useVolunteers"
import { describeService } from "@/features/volunteers/labels"
import { formatDate } from "@/lib/dates"

export function OrganizedServiceItem({
  service,
  ministries,
}: {
  service: OrganizedService
  ministries: Ministry[]
}) {
  const [open, setOpen] = useState<"edit" | "cancel" | null>(null)
  const close = () => setOpen(null)
  if (open === "edit") {
    return (
      <li className="py-5">
        <ServiceForm
          service={service}
          ministries={ministries}
          onClose={close}
        />
      </li>
    )
  }
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold break-words">{service.title}</h2>
        <p className="font-medium">
          {service.ministry}. {describeService(service)}
        </p>
        <ServiceFacts {...service} />
        {service.waiting > 0 && (
          <p className="font-medium">
            {service.waiting === 1
              ? "1 persona espera tu respuesta"
              : `${service.waiting} personas esperan tu respuesta`}
          </p>
        )}
        <p className="text-muted-foreground">
          {service.chat ? "Con grupo de WhatsApp. " : ""}Recibe personas hasta
          el {formatDate(service.until)}
        </p>
      </div>
      {open === "cancel" ? (
        <CancelForm service={service} onClose={close} />
      ) : (
        <Actions service={service} onOpen={setOpen} />
      )}
    </li>
  )
}

function Actions({
  service,
  onOpen,
}: {
  service: OrganizedService
  onOpen: (form: "edit" | "cancel") => void
}) {
  const { id, status, version, waiting } = service
  const end = useVolunteerChange(closeService)
  return (
    <div className="flex flex-wrap gap-3">
      {status !== "CANCELLED" && (
        <Link
          to={`/administracion/voluntariado/${id}`}
          className={cn(
            buttonVariants({ variant: waiting > 0 ? "default" : "outline" })
          )}
        >
          Personas
        </Link>
      )}
      {status === "OPEN" && (
        <>
          <Button variant="outline" onClick={() => onOpen("edit")}>
            Cambiar
          </Button>
          <ConfirmAction
            label="Cerrar"
            message="Nadie más se podrá ofrecer. A quienes esperan respuesta les avisamos que ya terminó."
            confirmLabel="Sí, cerrar"
            pendingLabel="Guardando…"
            change={end}
            onConfirm={() => end.mutate({ id, version })}
          />
          <Button variant="outline" onClick={() => onOpen("cancel")}>
            Cancelar el servicio
          </Button>
        </>
      )}
    </div>
  )
}

function CancelForm({
  service,
  onClose,
}: {
  service: OrganizedService
  onClose: () => void
}) {
  const [reason, setReason] = useState("")
  const cancel = useVolunteerChange(cancelService)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (cancel.isPending) return
    cancel.mutate({ id: service.id, version: service.version, reason })
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
      <LabeledTextarea
        label="¿Por qué se cancela?"
        autoFocus
        rows={3}
        maxLength={200}
        value={reason}
        help="Lo leerán quienes sirven allí y quienes se ofrecieron."
        onChange={(event) => {
          setReason(event.target.value)
          cancel.reset()
        }}
      />
      <FormResult error={cancel.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="danger" disabled={cancel.isPending}>
          {cancel.isPending ? "Guardando…" : "Sí, cancelar"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
