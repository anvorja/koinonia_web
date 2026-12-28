import { Dialog } from "@base-ui/react/dialog"
import { X } from "lucide-react"
import type { ReactNode } from "react"
import { DialogFrame } from "@/components/DialogFrame"
import { Button } from "@/components/ui/button"

/** A short task that needs all the attention. It is mounted only while it is open. */
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <DialogFrame
        parts={Dialog}
        title={title}
        close={
          <Dialog.Close
            render={<Button variant="ghost" size="icon" aria-label="Cerrar" />}
          >
            <X aria-hidden />
          </Dialog.Close>
        }
      >
        {children}
      </DialogFrame>
    </Dialog.Root>
  )
}
