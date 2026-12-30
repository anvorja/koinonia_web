import { useState } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import { removeClosure, saveClosure } from "@/features/publishing/api/church"
import type { Closure } from "@/features/publishing/api/church"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { useChurchChange } from "@/features/publishing/hooks/usePublishing"
import { today } from "@/lib/dates"

const NEW = "new"

export function Closures({ closures }: { closures: Closure[] }) {
  /** The one being written: its id, or a new one. */
  const [open, setOpen] = useState<string | null>(null)
  const [done, setDone] = useState<string | false>(false)
  const close = (message: string | false = false) => {
    setOpen(null)
    setDone(message)
  }
  const edit = (id: string) => {
    setOpen(id)
    setDone(false)
  }
  return (
    <div className="space-y-5">
      {closures.length > 0 ? (
        <ul className="divide-y panel px-5">
          {closures.map((closure) => (
            <li key={closure.id} className="space-y-3 py-4">
              {open === closure.id ? (
                <ClosureForm closure={closure} onClose={close} />
              ) : (
                <Written
                  closure={closure}
                  onEdit={() => edit(closure.id)}
                  onRemoved={() => close("Quitamos el aviso.")}
                />
              )}
            </li>
          ))}
        </ul>
      ) : (
        open !== NEW && (
          <p className="text-muted-foreground">
            No hay avisos. Se sigue el horario normal.
          </p>
        )
      )}
      <FormResult error={null} done={done} />
      {open === NEW ? (
        <div className="panel p-5">
          <ClosureForm onClose={close} />
        </div>
      ) : (
        <Button variant="outline" onClick={() => edit(NEW)}>
          Avisar que no habrá atención
        </Button>
      )}
    </div>
  )
}

function Written({
  closure,
  onEdit,
  onRemoved,
}: {
  closure: Closure
  onEdit: () => void
  onRemoved: () => void
}) {
  const remove = useChurchChange(removeClosure)
  return (
    <>
      <div>
        <p className="font-medium">{closure.text}</p>
        {closure.reason && (
          <p className="break-words text-muted-foreground">{closure.reason}</p>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={onEdit}>
          Cambiar
        </Button>
        <ConfirmAction
          label="Quitar"
          message="El aviso deja de verse y vuelve a aplicar el horario normal en esos días."
          confirmLabel="Sí, quitarlo"
          pendingLabel="Quitándolo…"
          change={remove}
          onConfirm={() => remove.mutate(closure.id, { onSuccess: onRemoved })}
        />
      </div>
    </>
  )
}

function ClosureForm({
  closure,
  onClose,
}: {
  closure?: Closure
  onClose: (done?: string) => void
}) {
  const save = useChurchChange(saveClosure)
  const [data, setData] = useState({
    from: closure?.from ?? today(),
    to: closure?.to ?? today(),
    reason: closure?.reason ?? "",
  })
  const change = (changed: Partial<typeof data>) => {
    setData({ ...data, ...changed })
    save.reset()
  }
  return (
    <form
      noValidate
      className="max-w-prose space-y-5"
      onSubmit={(event) => {
        event.preventDefault()
        if (save.isPending) return
        save.mutate(
          { id: closure?.id, ...data },
          {
            onSuccess: () =>
              onClose("Aviso publicado. Ya lo ven todas las personas."),
          }
        )
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <LabeledInput
          label="Primer día sin atención"
          type="date"
          min={closure ? undefined : today()}
          value={data.from}
          onChange={({ target: { value } }) =>
            // The last day is never before the first.
            change({ from: value, to: data.to < value ? value : data.to })
          }
        />
        <LabeledInput
          label="Último día sin atención"
          type="date"
          min={data.from}
          value={data.to}
          onChange={({ target: { value } }) => change({ to: value })}
        />
      </div>
      <LabeledInput
        label="Motivo (opcional)"
        maxLength={200}
        autoComplete="off"
        help="Por ejemplo, «Vacaciones». Lo lee cualquier persona: no escribas motivos de salud ni datos de nadie."
        value={data.reason}
        onChange={({ target: { value } }) => change({ reason: value })}
      />
      <FormResult error={save.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Publicando…" : "Publicar el aviso"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => onClose()}>
          Volver
        </Button>
      </div>
    </form>
  )
}
