import { cn } from "cn"
import { Bookmark } from "lucide-react"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { Button, buttonVariants } from "@/components/ui/button"
import { flagPrayer, keepPrayer } from "@/features/prayer/api/prayer"
import type { SharedPrayer } from "@/features/prayer/api/prayer"
import { PrayerText } from "@/features/prayer/components/PrayerText"
import { usePrayerChange } from "@/features/prayer/hooks/usePrayers"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"

export function SharedPrayerItem({ prayer }: { prayer: SharedPrayer }) {
  const keep = usePrayerChange(keepPrayer)
  const flag = usePrayerChange(flagPrayer)
  const { id, own, saved, author, group } = prayer
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-2">
        <p className="font-semibold break-words">
          {author ?? (group ? "Alguien del grupo" : "Alguien de la comunidad")}
          {own && " (tú)"}
        </p>
        {group && (
          <p className="break-words text-muted-foreground">
            Solo la ve tu grupo: {group}
          </p>
        )}
        <PrayerText {...prayer} />
      </div>
      <div className="flex flex-wrap gap-3">
        <Button
          variant={saved ? "secondary" : "outline"}
          aria-pressed={saved}
          disabled={keep.isPending}
          onClick={() => keep.mutate({ id, keep: !saved })}
        >
          <Bookmark aria-hidden className={saved ? "fill-current" : ""} />
          {saved ? "En mi lista" : "Guardar en mi lista"}
        </Button>
        {own ? (
          <Link
            to="/oracion/mias"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Cambiarla
          </Link>
        ) : flag.isSuccess ? null : (
          <ConfirmAction
            label="Pedir revisión"
            danger={false}
            message="Úsalo si nombra a alguien o cuenta algo que no debería estar aquí. Un pastor la leerá de nuevo. Quien la escribió no sabrá que fuiste tú."
            confirmLabel="Sí, pedir revisión"
            pendingLabel="Enviando…"
            change={flag}
            onConfirm={() => flag.mutate(id)}
          />
        )}
      </div>
      <FormResult
        error={keep.error}
        done={flag.isSuccess && "Gracias. Un pastor la leerá de nuevo."}
      />
    </li>
  )
}
