import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import { useFamily } from "@/features/family/hooks/useFamily"
import { useAuth } from "@/hooks/useAuth"

/** On the home page, only while someone waits for an answer. */
export function FamilyNotice() {
  const { account } = useAuth()
  const { data } = useFamily(account?.communityAccess === true)
  if (!data) return null
  const waiting =
    data.invitations.length +
    data.relatives.filter(({ sent, status }) => !sent && status === "PENDING")
      .length
  if (waiting === 0) return null
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-panel bg-secondary p-6">
      <h2 className="text-xl font-semibold">
        {waiting === 1
          ? "Tienes una solicitud de familia u hogar"
          : `Tienes ${waiting} solicitudes de familia u hogar`}
      </h2>
      <Link to="/perfil/familia" className={cn(buttonVariants())}>
        Ver y responder
      </Link>
    </section>
  )
}
