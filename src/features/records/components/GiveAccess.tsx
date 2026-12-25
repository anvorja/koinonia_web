import { useState } from "react"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { FormResult } from "@/components/FormResult"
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
    <div className="space-y-3">
      {asking ? (
        <ConfirmPanel
          label={label}
          message={message}
          confirmLabel="Crear clave temporal"
          pendingLabel="Creando…"
          pending={give.isPending}
          onConfirm={() => give.mutate(recordIds)}
          onCancel={() => setAsking(false)}
        />
      ) : (
        <Button onClick={() => setAsking(true)}>{label}</Button>
      )}
      <FormResult error={give.error} />
    </div>
  )
}
