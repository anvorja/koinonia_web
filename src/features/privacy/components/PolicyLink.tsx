import { Link } from "react-router"

export function PolicyLink({ children }: { children: string }) {
  return (
    <Link
      to="/privacidad"
      className="inline-flex min-h-12 items-center rounded-lg font-medium text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {children}
    </Link>
  )
}
