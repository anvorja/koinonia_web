import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import { useContacts } from "@/features/talents/hooks/useContacts"
import { useAuth } from "@/hooks/useAuth"

/** On the home page, only while someone waits for an answer. */
export function ContactsNotice() {
  const { account } = useAuth()
  const { data } = useContacts(account?.communityAccess === true)
  const waiting =
    data?.filter(({ sent, status }) => !sent && status === "PENDING").length ??
    0
  if (waiting === 0) return null
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-panel bg-secondary p-6">
      <h2 className="text-xl font-semibold">
        {waiting === 1
          ? "Una persona quiere hablar contigo"
          : `${waiting} personas quieren hablar contigo`}
      </h2>
      <Link to="/comunidad/contactos" className={cn(buttonVariants())}>
        Ver y responder
      </Link>
    </section>
  )
}
