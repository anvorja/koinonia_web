import { ChevronsUpDown, UserRound } from "lucide-react"
import { Link } from "react-router"
import { AccountMenu } from "@/app/AccountMenu"
import { useAuth } from "@/hooks/useAuth"
import { initials, roleNames } from "@/lib/people"

const shape =
  "flex min-w-0 items-center gap-2.5 rounded-control p-1.5 text-left outline-none hover:bg-sidebar-current focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-sidebar-current"

/** Who is signed in. Without an account it leads to where someone signs in. */
export function AccountButton({
  narrow = false,
  side,
}: {
  narrow?: boolean
  side: "top" | "bottom"
}) {
  const { account, email, status } = useAuth()
  const name =
    account?.displayName ??
    (status === "anonymous" ? "Sin ingresar" : "Tu perfil")
  const content = (
    <>
      <span
        aria-hidden
        className="grid size-8 shrink-0 place-items-center rounded-full bg-avatar text-sm font-bold text-avatar-foreground"
      >
        {account?.displayName ? (
          initials(account.displayName)
        ) : (
          <UserRound className="size-4" />
        )}
      </span>
      <span className={narrow ? "sr-only" : "min-w-0 flex-1 leading-tight"}>
        <span className="block truncate font-semibold">{name}</span>
        <span
          title={email ?? undefined}
          className="block truncate text-sm text-muted-foreground"
        >
          {account ? (email ?? roleNames(account)) : "Perfil y apariencia"}
        </span>
      </span>
      {!narrow && account && (
        <ChevronsUpDown
          aria-hidden
          className="size-3.5 shrink-0 text-muted-foreground"
        />
      )}
    </>
  )
  if (!account) {
    return (
      <Link to="/perfil" className={shape}>
        {content}
      </Link>
    )
  }
  return (
    <AccountMenu
      side={side}
      trigger={
        <button type="button" className={shape}>
          {content}
        </button>
      }
    />
  )
}
