import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput, LabeledTextarea } from "@/components/ui/labeled"
import {
  changeLeader,
  pauseGroup,
  resumeGroup,
} from "@/features/groups/api/groups"
import type { OfficialGroup } from "@/features/groups/api/groups"
import { useGroupChange } from "@/features/groups/hooks/useGroups"
import { describeLeaders, describeWhen } from "@/features/groups/labels"

export function OfficialGroupItem({ group }: { group: OfficialGroup }) {
  const [open, setOpen] = useState<"leader" | "pause" | null>(null)
  const close = () => setOpen(null)
  const { people, capacity, paused, pausedWhy } = group
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">{group.name}</h3>
        {paused && (
          <p className="font-medium break-words">Suspendido: {pausedWhy}</p>
        )}
        <p>
          {group.zone}. {describeWhen(group)}
        </p>
        <p className="text-muted-foreground">
          {describeLeaders(group.leaders)}. Han entrado {people} de {capacity}
        </p>
      </div>
      {open === "leader" ? (
        <LeaderForm group={group} onClose={close} />
      ) : open === "pause" ? (
        <PauseForm group={group} onClose={close} />
      ) : (
        <Actions group={group} onOpen={setOpen} />
      )}
    </li>
  )
}

function Actions({
  group,
  onOpen,
}: {
  group: OfficialGroup
  onOpen: (form: "leader" | "pause") => void
}) {
  const { id, version, paused, own, name } = group
  const resume = useGroupChange(resumeGroup)
  return (
    <div className="space-y-3">
      {paused && own && (
        <p>Tú lideras este grupo: lo debe reactivar otra persona.</p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          aria-label={`Cambiar líder de ${name}`}
          onClick={() => onOpen("leader")}
        >
          Cambiar líder
        </Button>
        {!paused && (
          <Button
            variant="outline"
            aria-label={`Suspender ${name}`}
            onClick={() => onOpen("pause")}
          >
            Suspender
          </Button>
        )}
        {paused && !own && (
          <Button
            disabled={resume.isPending}
            aria-label={`Reactivar ${name}`}
            onClick={() => resume.mutate({ id, version })}
          >
            {resume.isPending ? "Guardando…" : "Reactivar"}
          </Button>
        )}
      </div>
      <FormResult error={resume.error} />
    </div>
  )
}

type FormProps = { group: OfficialGroup; onClose: () => void }

function LeaderForm({ group, onClose }: FormProps) {
  const [code, setCode] = useState("")
  const change = useGroupChange(changeLeader)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!change.isPending) {
      change.mutate({ id: group.id, code }, { onSuccess: onClose })
    }
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={`Cambiar líder de ${group.name}`}
      className="max-w-xl space-y-4"
    >
      <p>
        Quien lidera ahora deja de hacerlo en este momento. Los dos, y las
        personas del grupo, reciben un aviso.
      </p>
      <LabeledInput
        label="Código del nuevo líder"
        autoFocus
        maxLength={8}
        autoComplete="off"
        autoCapitalize="characters"
        value={code}
        help="Está en su «Perfil». Pregúntale antes si acepta."
        onChange={(event) => {
          setCode(event.target.value)
          change.reset()
        }}
      />
      <FormResult error={change.error} />
      <FormActions
        label="Sí, cambiar líder"
        pending={change.isPending}
        onClose={onClose}
      />
    </form>
  )
}

function PauseForm({ group, onClose }: FormProps) {
  const [reason, setReason] = useState("")
  const pause = useGroupChange(pauseGroup)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!pause.isPending) {
      pause.mutate(
        { id: group.id, version: group.version, reason },
        { onSuccess: onClose }
      )
    }
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={`Suspender ${group.name}`}
      className="max-w-xl space-y-4"
    >
      <LabeledTextarea
        label="¿Por qué se suspende?"
        autoFocus
        rows={3}
        maxLength={300}
        value={reason}
        help="Lo leerá el líder. La comunidad deja de ver el grupo, y sus personas dejan de ver la dirección, hasta que se reactive."
        onChange={(event) => {
          setReason(event.target.value)
          pause.reset()
        }}
      />
      <FormResult error={pause.error} />
      <FormActions
        label="Sí, suspender"
        pending={pause.isPending}
        onClose={onClose}
      />
    </form>
  )
}

function FormActions({
  label,
  pending,
  onClose,
}: {
  label: string
  pending: boolean
  onClose: () => void
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <Button type="submit" disabled={pending}>
        {pending ? "Guardando…" : label}
      </Button>
      <Button type="button" variant="outline" onClick={onClose}>
        Volver
      </Button>
    </div>
  )
}
