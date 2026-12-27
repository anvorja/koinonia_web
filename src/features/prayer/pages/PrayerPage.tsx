import { cn } from "cn"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { buttonVariants } from "@/components/ui/button"
import { PrayerBoard } from "@/features/prayer/components/PrayerBoard"
import { CommunityOnly } from "@/features/talents/components/CommunityOnly"
import { useAuth } from "@/hooks/useAuth"

export function PrayerPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Oración"
        description="Lo que la comunidad y tus grupos piden que llevemos en oración."
        actions={
          <Link
            to="/oracion/mias"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Tus peticiones
          </Link>
        }
      />
      <CommunityOnly>
        <PrayerBoard />
      </CommunityOnly>
      {account && !account.communityAccess && (
        <p className="max-w-prose">
          Mientras tanto, en «Tus peticiones» puedes escribirles a los pastores.
        </p>
      )}
    </div>
  )
}
