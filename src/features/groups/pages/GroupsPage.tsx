import { cn } from "cn"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { WatchNotice } from "@/components/WatchNotice"
import { buttonVariants } from "@/components/ui/button"
import { CommunityGroupItem } from "@/features/groups/components/CommunityGroupItem"
import { NeedNotice } from "@/features/groups/components/NeedNotice"
import { useGroups } from "@/features/groups/hooks/useGroups"
import { OpenCall } from "@/features/planner/components/OpenCall"
import { CommunityOnly } from "@/features/talents/components/CommunityOnly"
import { GroupInterest } from "@/features/territory/components/GroupInterest"
import { useAuth } from "@/hooks/useAuth"
import { useWatching } from "@/hooks/useWatching"

export function GroupsPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Grupos en hogares"
        description="Personas de la iglesia que se reúnen en una casa. La dirección la ven solo quienes entran."
        actions={
          account?.communityAccess && (
            <>
              <Link
                to="/grupos/mios"
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                Tus grupos
              </Link>
              <Link
                to="/grupos/mi-casa"
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                Ofrecer mi casa
              </Link>
            </>
          )
        }
      />
      <WatchNotice
        desk={{
          to: "/administracion/grupos",
          label: "Grupos, ministerios y sectores",
        }}
      />
      <CommunityOnly>
        <Board />
      </CommunityOnly>
    </div>
  )
}

function Board() {
  const { data, error, refetch } = useGroups()
  const watching = useWatching()
  const ready = !!data && !data.need && !watching
  return (
    <div className="space-y-8">
      {data?.need && !watching && <NeedNotice need={data.need} />}
      <QueryState
        query={{ data: data?.groups, error, refetch }}
        empty="Todavía no hay grupos aprobados. Puedes proponer uno en «Tus grupos»."
      >
        {(groups) => (
          <ul className="max-w-3xl divide-y panel px-5">
            {groups.map((group) => (
              <CommunityGroupItem key={group.id} group={group} ready={ready} />
            ))}
          </ul>
        )}
      </QueryState>
      {ready && <GroupInterest />}
      {ready && <OpenCall />}
    </div>
  )
}
