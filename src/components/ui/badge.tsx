import type { ReactNode } from "react"

const tones = {
  success: "bg-success text-success-foreground",
  neutral: "bg-muted text-muted-foreground",
}

/** A state in one or two words. */
export function Badge({
  tone,
  children,
}: {
  tone: keyof typeof tones
  children: ReactNode
}) {
  return (
    <span
      className={`inline-block rounded-badge px-2 py-0.5 text-sm font-medium whitespace-nowrap ${tones[tone]}`}
    >
      {children}
    </span>
  )
}
