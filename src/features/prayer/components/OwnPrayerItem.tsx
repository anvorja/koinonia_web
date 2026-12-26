import { useState } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import {
  deletePrayer,
  endPrayer,
  renewPrayer,
} from "@/features/prayer/api/prayer"
import type { OwnPrayer } from "@/features/prayer/api/prayer"
import { PrayerForm } from "@/features/prayer/components/PrayerForm"
import { PrayerText } from "@/features/prayer/components/PrayerText"
import { usePrayerChange } from "@/features/prayer/hooks/usePrayers"
import { audienceLabels, describeStatus } from "@/features/prayer/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"

export function OwnPrayerItem({ prayer }: { prayer: OwnPrayer }) {
  const [editing, setEditing] = useState(false)
  const renew = usePrayerChange(renewPrayer)
  const end = usePrayerChange(endPrayer)
  const remove = usePrayerChange(deletePrayer)
  if (editing) {
    return (
      <li className="py-5">
        <PrayerForm prayer={prayer} onClose={() => setEditing(false)} />
      </li>
    )
  }
  const { id, version, status, note } = prayer
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-2">
        <PrayerText {...prayer} />
        <p className="font-medium">
          {describeStatus(prayer)}
          {note && `: ${note}`}
        </p>
        <p className="text-muted-foreground">
          La lee: {audienceLabels[prayer.audience].toLowerCase()}
          {prayer.anonymous && ", sin tu nombre"}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={() => setEditing(true)}>
          {status === "ENDED" ? "Cambiar y volver a pedir" : "Cambiar"}
        </Button>
        {status === "PUBLISHED" && (
          <Button
            variant="outline"
            disabled={renew.isPending}
            onClick={() => renew.mutate({ id, version })}
          >
            {renew.isPending ? "Guardando…" : "Dejarla 7 días desde hoy"}
          </Button>
        )}
        {status !== "ENDED" && (
          <ConfirmAction
            label="Terminar"
            message="Los demás dejan de verla. Tú la conservas 90 días."
            confirmLabel="Sí, terminar"
            pendingLabel="Guardando…"
            change={end}
            onConfirm={() => end.mutate({ id, version })}
          />
        )}
        <ConfirmAction
          label="Borrar"
          message="La borramos ahora y para siempre, también para quien la guardó."
          confirmLabel="Sí, borrar"
          pendingLabel="Borrando…"
          change={remove}
          onConfirm={() => remove.mutate(id)}
        />
      </div>
      <FormResult error={renew.error} />
    </li>
  )
}
