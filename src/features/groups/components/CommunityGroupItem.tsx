import { useState } from "react"
import type { FormEvent } from "react"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import { askToJoin } from "@/features/groups/api/groups"
import type { CommunityGroup } from "@/features/groups/api/groups"
import { useGroupChange } from "@/features/groups/hooks/useGroups"
import {
  describeLeaders,
  describeSpots,
  describeWhen,
} from "@/features/groups/labels"

export function CommunityGroupItem({
  group,
  ready,
}: {
  group: CommunityGroup
  /** Nothing is missing to ask. */
  ready: boolean
}) {
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold break-words">{group.name}</h2>
        <p className="font-medium">
          {group.zone}. {describeWhen(group)}
        </p>
        <p className="max-w-prose break-words whitespace-pre-line">
          {group.about}
        </p>
        <p className="text-muted-foreground">
          {describeLeaders(group.leaders)}. {describeSpots(group.spots)}
        </p>
      </div>
      <Standing group={group} ready={ready} />
    </li>
  )
}

function Standing({ group, ready }: { group: CommunityGroup; ready: boolean }) {
  if (group.leading || group.status === "IN" || group.status === "ASKED") {
    return (
      <p>
        {group.leading
          ? "Eres líder de este grupo. "
          : group.status === "IN"
            ? "Estás en este grupo. "
            : "Ya pediste ingreso. "}
        <Link
          to="/grupos/mios"
          className="font-semibold text-secondary-foreground underline underline-offset-4"
        >
          Ver en Tus grupos
        </Link>
      </p>
    )
  }
  if (group.status === "DECLINED") {
    return (
      <p className="text-muted-foreground">
        Por ahora no puedes pedir ingreso a este grupo.
      </p>
    )
  }
  return ready && group.spots > 0 && group.leaders.length > 0 ? (
    <Ask group={group} />
  ) : null
}

function Ask({ group }: { group: CommunityGroup }) {
  const [writing, setWriting] = useState(false)
  const [message, setMessage] = useState("")
  const ask = useGroupChange(askToJoin)
  if (!writing) {
    return (
      <Button
        variant="outline"
        aria-label={`Pedir ingreso a ${group.name}`}
        onClick={() => setWriting(true)}
      >
        Pedir ingreso
      </Button>
    )
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!ask.isPending) ask.mutate({ id: group.id, message })
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={`Pedir ingreso a ${group.name}`}
      className="max-w-xl space-y-4"
    >
      <LabeledTextarea
        label="Mensaje para el líder (opcional)"
        autoFocus
        rows={3}
        maxLength={300}
        value={message}
        help="El líder verá tu nombre y este mensaje. Si te acepta, verás la dirección."
        onChange={(event) => {
          setMessage(event.target.value)
          ask.reset()
        }}
      />
      <FormResult error={ask.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={ask.isPending}>
          {ask.isPending ? "Enviando…" : "Enviar solicitud"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setWriting(false)}
        >
          Volver
        </Button>
      </div>
    </form>
  )
}
