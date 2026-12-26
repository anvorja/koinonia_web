import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import { ReviewItem } from "@/features/talents/components/ReviewItem"
import { useTalentReviews } from "@/features/talents/hooks/useTalents"
import { useAuth } from "@/hooks/useAuth"

export function TalentReviewsPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Profesiones por comprobar"
        description="Personas que quieren mostrar que la iglesia revisó su documento."
      />
      {account?.secondFactorNeeded ? <SecondFactorNotice /> : <Reviews />}
    </div>
  )
}

function Reviews() {
  return (
    <QueryState
      query={useTalentReviews()}
      empty="No hay profesiones por comprobar."
    >
      {(items) => (
        <ul className="divide-y rounded-2xl bg-card px-5">
          {items.map((review) => (
            <ReviewItem key={review.id} review={review} />
          ))}
        </ul>
      )}
    </QueryState>
  )
}
