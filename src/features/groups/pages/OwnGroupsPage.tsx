import { useState } from "react"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { GroupForm } from "@/features/groups/components/GroupForm"
import { NeedNotice } from "@/features/groups/components/NeedNotice"
import { OwnGroupItem } from "@/features/groups/components/OwnGroupItem"
import { useGroups, useOwnGroups } from "@/features/groups/hooks/useGroups"
import { CommunityOnly } from "@/features/talents/components/CommunityOnly"

export function OwnGroupsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Tus grupos"
        description="En los que estás, los que lideras, los que propusiste y los que recibes en tu casa."
      />
      <CommunityOnly>
        <Own />
      </CommunityOnly>
    </div>
  )
}

function Own() {
  const [proposing, setProposing] = useState(false)
  const need = useGroups().data?.need
  return (
    <div className="space-y-8">
      {need && <NeedNotice need={need} />}
      {proposing ? (
        <GroupForm onClose={() => setProposing(false)} />
      ) : (
        need === null && (
          <Button onClick={() => setProposing(true)}>Proponer un grupo</Button>
        )
      )}
      <QueryState
        query={useOwnGroups()}
        empty="Todavía no estás en ningún grupo."
      >
        {(groups) => (
          <ul className="max-w-3xl divide-y rounded-2xl bg-card px-5">
            {groups.map((group) => (
              <OwnGroupItem key={group.id} group={group} />
            ))}
          </ul>
        )}
      </QueryState>
    </div>
  )
}
