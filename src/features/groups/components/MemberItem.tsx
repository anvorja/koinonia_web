import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { answerMember, removeMember } from "@/features/groups/api/groups"
import type { GroupMember } from "@/features/groups/api/groups"
import { useGroupChange } from "@/features/groups/hooks/useGroups"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { dayOf, formatDate } from "@/lib/dates"

export function MemberItem({
  groupId,
  member,
}: {
  groupId: string
  member: GroupMember
}) {
  const { accountId, code, message, since, status } = member
  const name = member.name ?? "Sin nombre"
  const answer = useGroupChange(answerMember)
  const remove = useGroupChange(removeMember)
  const reply = (accepted: boolean) =>
    answer.mutate({ id: groupId, accountId, accepted })
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <p className="font-semibold break-words">
          {name}{" "}
          <span className="font-normal text-muted-foreground">
            Código {code}
          </span>
        </p>
        {message && (
          <p className="max-w-prose break-words whitespace-pre-line">
            {message}
          </p>
        )}
        <p className="text-muted-foreground">
          {status === "IN" ? "En el grupo desde el" : "Lo pidió el"}{" "}
          {formatDate(dayOf(since))}
        </p>
      </div>
      {status === "ASKED" ? (
        <>
          <div className="flex flex-wrap gap-3">
            <Button
              disabled={answer.isPending}
              aria-label={`Aceptar a ${name}`}
              onClick={() => reply(true)}
            >
              Aceptar
            </Button>
            <Button
              variant="outline"
              disabled={answer.isPending}
              aria-label={`No aceptar a ${name}`}
              onClick={() => reply(false)}
            >
              No aceptar
            </Button>
          </div>
          <FormResult error={answer.error} />
        </>
      ) : (
        <ConfirmAction
          label="Retirar"
          message={`${name} deja de ver la dirección. No le decimos el motivo. Si está en el grupo de WhatsApp, retira también a esta persona allí: la aplicación no puede hacerlo.`}
          confirmLabel="Sí, retirar"
          pendingLabel="Guardando…"
          change={remove}
          onConfirm={() => remove.mutate({ id: groupId, accountId })}
        />
      )}
    </li>
  )
}
