import { useState } from "react"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { Button } from "@/components/ui/button"
import { removeRole } from "@/features/roles/api/roles"
import type { Person, RoleAssignment } from "@/features/roles/api/roles"
import { useRoleChange } from "@/features/roles/hooks/useRoleChange"
import { formatDate } from "@/lib/dates"
import { roleLabels } from "@/lib/roles"

export function AssignedRole({
  person,
  assignment,
  removable,
}: {
  person: Person
  assignment: RoleAssignment
  removable: boolean
}) {
  const [confirming, setConfirming] = useState(false)
  const remove = useRoleChange(removeRole)
  const label = assignment.scopeName
    ? `${roleLabels[assignment.role]}: ${assignment.scopeName}`
    : roleLabels[assignment.role]

  return (
    <li className="space-y-3">
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4">
        <p className="min-w-0 break-words">
          <span className="font-medium">{label}</span>
          {assignment.lastDay && (
            <span className="text-muted-foreground">
              {" "}
              hasta el {formatDate(assignment.lastDay)}
            </span>
          )}
        </p>
        {removable && !confirming && (
          <Button
            variant="ghost"
            className="-mr-5"
            aria-label={`Quitar ${label}`}
            onClick={() => setConfirming(true)}
          >
            Quitar
          </Button>
        )}
      </div>
      {confirming && (
        <ConfirmPanel
          label={`Quitar ${label}`}
          message={`${person.displayName ?? "Esta persona"} perderá estos permisos de inmediato.`}
          confirmLabel="Quitar rol"
          pendingLabel="Quitando…"
          pending={remove.isPending}
          onConfirm={() =>
            remove.mutate({
              personId: person.id,
              assignmentId: assignment.id,
            })
          }
          onCancel={() => setConfirming(false)}
        />
      )}
      {remove.error && (
        <p role="alert" className="text-destructive">
          {remove.error.message}
        </p>
      )}
    </li>
  )
}
