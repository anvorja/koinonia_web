import { AccountCode } from "@/components/AccountCode"
import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import type { Account } from "@/features/auth/api/session"
import { useOwnData } from "@/features/people/hooks/usePeopleData"
import { relationOf } from "@/features/people/labels"
import { roleLabels } from "@/lib/roles"
import { kindLedBy } from "@/lib/scopes"
import { isTechnical } from "@/lib/people"

export function AccountSummary({
  account,
  email,
}: {
  account: Account
  email: string | null
}) {
  const general = account.roles.filter((role) => !kindLedBy(role))
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Tu cuenta</h2>
      <dl className="max-w-md space-y-4">
        {email && (
          <div>
            <dt className="text-muted-foreground">
              Correo con el que ingresas
            </dt>
            <dd className="font-medium break-words">{email}</dd>
          </div>
        )}
        {!isTechnical(account) && <Relation />}
        {account.roles.length > 0 && (
          <div>
            <dt className="text-muted-foreground">Tus roles</dt>
            {general.length > 0 && (
              <dd className="font-medium">
                {general.map((role) => roleLabels[role]).join(", ")}
              </dd>
            )}
            {account.responsibilities.map(({ role, scopeId, scopeName }) => (
              <dd key={`${role}-${scopeId}`} className="font-medium">
                {roleLabels[role]}:{" "}
                <Link
                  to={`/responsabilidades/${scopeId}`}
                  className={cn(
                    buttonVariants({ variant: "link" }),
                    "h-auto min-h-12 px-0 whitespace-normal"
                  )}
                >
                  {scopeName}
                </Link>
              </dd>
            ))}
          </div>
        )}
        <div>
          <dt className="text-muted-foreground">Código de tu cuenta</dt>
          <dd className="font-medium">
            <AccountCode code={account.code} />
          </dd>
          <dd className="text-muted-foreground">
            {isTechnical(account)
              ? "Con él te reconocen si pides ayuda."
              : "Con él la iglesia te reconoce y tu familia puede agregarte."}
          </dd>
        </div>
      </dl>
    </section>
  )
}

function Relation() {
  const { data: own, error } = useOwnData()
  if (error) return null
  const membership = own?.official?.membership
  return (
    <div>
      <dt className="text-muted-foreground">Tu relación con la iglesia</dt>
      <dd className="font-medium">
        {own ? relationOf(membership) : "Cargando…"}
      </dd>
      {own && !membership && (
        <dd className="text-muted-foreground">
          La iglesia lo confirma cuando hace tu ficha.
        </dd>
      )}
    </div>
  )
}
