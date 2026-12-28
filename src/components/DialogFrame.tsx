import type { AlertDialog } from "@base-ui/react/alert-dialog"
import type { Dialog } from "@base-ui/react/dialog"
import type { ReactNode } from "react"

/** How every dialog looks, whether it asks or has a form. */
export function DialogFrame({
  parts: { Portal, Backdrop, Popup, Title },
  title,
  close,
  children,
}: {
  parts: typeof AlertDialog | typeof Dialog
  title: string
  close?: ReactNode
  children: ReactNode
}) {
  return (
    <Portal>
      <Backdrop className="fixed inset-0 z-20 bg-overlay transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <Popup className="fixed top-1/2 left-1/2 z-20 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg -translate-1/2 overflow-y-auto rounded-panel border bg-popover text-popover-foreground shadow-[0_1.25rem_3.5rem_-0.75rem_rgb(0_0_0/0.45)] outline-none data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0 motion-safe:transition-[opacity,scale] motion-safe:duration-150">
        <div className="flex min-h-14 items-center justify-between gap-4 border-b px-6 py-3">
          <Title className="text-xl font-semibold break-words">{title}</Title>
          {close}
        </div>
        <div className="px-6 pt-5 pb-6">{children}</div>
      </Popup>
    </Portal>
  )
}
