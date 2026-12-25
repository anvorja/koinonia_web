import type { Account } from "@/features/auth/api/session"
import { roleLabels } from "@/lib/roles"

export function AccountSummary({ account }: { account: Account }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Tu cuenta</h2>
      <dl className="max-w-md space-y-4">
        {account.roles.length > 0 && (
          <div>
            <dt className="text-muted-foreground">Tus roles</dt>
            <dd className="font-medium">
              {account.roles.map((role) => roleLabels[role]).join(", ")}
            </dd>
          </div>
        )}
        <div>
          <dt className="text-muted-foreground">Código de tu cuenta</dt>
          <dd className="font-medium tabular-nums">{account.code}</dd>
          <dd className="text-muted-foreground">
            Sirve para que la iglesia te reconozca si alguien más tiene tu
            nombre.
          </dd>
        </div>
      </dl>
    </section>
  )
}
