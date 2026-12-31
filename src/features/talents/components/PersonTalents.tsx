import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import { AskContact } from "@/features/talents/components/AskContact"
import { TalentFacts } from "@/features/talents/components/TalentFacts"
import { usePersonTalents } from "@/features/talents/hooks/useTalents"
import { useWatching } from "@/hooks/useWatching"
import { cn } from "@/lib/utils"

/** On the profile of someone. Without talents, or without permission, there is nothing to say. */
export function PersonTalents({
  accountId,
  name,
  own,
}: {
  accountId: string
  name: string
  own: boolean
}) {
  const { data } = usePersonTalents(accountId)
  const watching = useWatching()
  if (!data || data.length === 0) return null
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Talentos</h2>
      <ul className="max-w-3xl divide-y panel px-5">
        {data.map((talent) => (
          <li key={talent.id} className="space-y-4 py-5">
            <div className="space-y-1">
              <h3 className="text-lg font-semibold break-words">
                {talent.title}
              </h3>
              <TalentFacts talent={talent} />
            </div>
            {!own && (
              <div className="flex flex-wrap items-start gap-3">
                {!watching && <AskContact talent={talent} name={name} />}
                <Link
                  to={`/perfil/seguridad/denunciar?persona=${accountId}&talento=${talent.id}`}
                  aria-label={`Denunciar este talento: ${talent.title}`}
                  className={cn(buttonVariants({ variant: "ghost" }))}
                >
                  Denunciar este talento
                </Link>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
