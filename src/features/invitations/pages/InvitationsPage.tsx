import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import { InvitationItem } from "@/features/invitations/components/InvitationItem"
import { InviteForm } from "@/features/invitations/components/InviteForm"
import { useInvitations } from "@/features/invitations/hooks/useInvitations"
import { useAuth } from "@/hooks/useAuth"

export function InvitationsPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-10">
      <PageHeader
        title="Invitaciones"
        description="Un código de un solo uso verifica la cuenta de alguien que la iglesia ya conoce."
      />
      {account?.verifiesPeople ? (
        <Invitations />
      ) : account?.secondFactorNeeded ? (
        <SecondFactorNotice />
      ) : (
        <p className="max-w-prose">
          Tu cuenta no puede invitar personas. Si crees que debería, habla con
          la iglesia.
        </p>
      )}
    </div>
  )
}

function Invitations() {
  const invitations = useInvitations()
  return (
    <div className="grid items-start gap-10 xl:grid-cols-[24rem_minmax(0,1fr)]">
      <section className="space-y-4 lg:rounded-2xl lg:bg-card lg:p-8">
        <h2 className="text-xl font-semibold">Invitar a una persona</h2>
        <InviteForm />
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Últimas invitaciones</h2>
        <QueryState query={invitations} empty="Todavía no hay invitaciones.">
          {(items) => (
            <ul className="divide-y rounded-2xl bg-card px-5">
              {items.map((invitation) => (
                <InvitationItem key={invitation.id} invitation={invitation} />
              ))}
            </ul>
          )}
        </QueryState>
      </section>
    </div>
  )
}
