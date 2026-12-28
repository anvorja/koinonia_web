import { Link } from "react-router"

export function Brand({ narrow = false }: { narrow?: boolean }) {
  return (
    <Link
      to="/"
      aria-label={narrow ? "Koinonía" : undefined}
      className="flex items-center gap-2.5 rounded-control text-xl font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <img src="/favicon.svg" alt="" className="size-9 desk:size-7" />
      {!narrow && "Koinonía"}
    </Link>
  )
}
