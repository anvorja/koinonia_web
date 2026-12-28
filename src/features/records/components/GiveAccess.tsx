import { useState } from "react"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { Button } from "@/components/ui/button"
import { GivenAccessList } from "@/features/records/components/GivenAccessList"
import { useGiveAccess } from "@/features/records/hooks/useRecords"

export function GiveAccess({
  recordIds,
  label,
  message,
}: {
  recordIds: string[]
  label: string
  message: string
}) {
  const [asking, setAsking] = useState(false)
  const give = useGiveAccess()
  if (give.data) {
    return (
      <GivenAccessList
        given={give.data}
        onDone={() => {
          give.reset()
          setAsking(false)
        }}
      />
    )
  }
  return (
    <>
      <Button onClick={() => setAsking(true)}>{label}</Button>
      {asking && (
        <ConfirmPanel
          label={label}
          message={message}
          confirmLabel="Crear clave temporal"
          pendingLabel="Creando…"
          pending={give.isPending}
          error={give.error}
          onConfirm={() => give.mutate(recordIds)}
          onCancel={() => setAsking(false)}
        />
      )}
    </>
  )
}
