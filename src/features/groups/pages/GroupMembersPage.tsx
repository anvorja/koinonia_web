import { useParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { MemberItem } from "@/features/groups/components/MemberItem"
import { useMembers, useOwnGroups } from "@/features/groups/hooks/useGroups"

export function GroupMembersPage() {
  const { id = "" } = useParams()
  const group = useOwnGroups().data?.find((each) => each.id === id)
  return (
    <div className="space-y-8">
      <PageHeader
        title="Personas del grupo"
        description={`${group ? `${group.name}. ` : ""}Solo tú ves esta lista.`}
      />
      <QueryState
        query={useMembers(id)}
        empty="Todavía nadie ha pedido ingreso."
      >
        {(members) => (
          <ul className="max-w-3xl divide-y rounded-2xl bg-card px-5">
            {[...members]
              .sort((a, b) => a.status.localeCompare(b.status))
              .map((member) => (
                <MemberItem
                  key={member.accountId}
                  groupId={id}
                  member={member}
                />
              ))}
          </ul>
        )}
      </QueryState>
    </div>
  )
}
