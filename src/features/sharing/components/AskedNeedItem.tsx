import { cn } from "@/lib/utils"
import { useState } from "react"
import type { FormEvent } from "react"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { Button, buttonVariants } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledSelect } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import {
  assignGift,
  declineNeed,
  handGift,
  releaseGift,
} from "@/features/sharing/api/sharing"
import type { AskedNeed, OfferedGift } from "@/features/sharing/api/sharing"
import { PrepareForm } from "@/features/sharing/components/PrepareForm"
import { ReasonForm } from "@/features/sharing/components/ReasonForm"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"
import { dayOf, formatDate } from "@/lib/dates"

type Props = { need: AskedNeed; gifts: OfferedGift[] }

export function AskedNeedItem({ need, gifts }: Props) {
  const [open, setOpen] = useState<"gift" | "store" | "hand" | "no" | null>(
    null
  )
  const release = useSharingChange(releaseGift)
  const decline = useSharingChange(declineNeed)
  const person = need.person ?? "Sin nombre"
  const { id, version } = need
  const close = () => setOpen(null)
  const gift = gifts.find((each) => each.id === need.giftId)
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="font-semibold break-words">{person}</h3>
        <p className="max-w-prose break-words whitespace-pre-line">
          {need.what}
          {need.medicine && " (medicina)"}
        </p>
        {need.status !== "WAITING" && need.gift && (
          <p className="font-medium break-words">Se le entrega: {need.gift}</p>
        )}
        <p className="text-muted-foreground">
          {need.status === "HANDED"
            ? "Falta que la persona confirme que lo recibió."
            : need.status === "ASSIGNED"
              ? need.ready || need.prepared
                ? "Ya le avisamos que puede recogerlo."
                : gift && !gift.atChurch
                  ? "Falta que llegue a la iglesia."
                  : "Falta que lo revise la persona del área de la salud."
              : `Espera desde el ${formatDate(dayOf(need.createdAt))}.`}
        </p>
      </div>
      {need.mine ? (
        <p className="text-muted-foreground">
          Es tuyo. Lo atiende otra persona de la oficina.
        </p>
      ) : open === "gift" ? (
        <AssignForm need={need} gifts={gifts} onClose={close} />
      ) : open === "store" ? (
        <PrepareForm need={need} onClose={close} />
      ) : open === "hand" ? (
        <HandForm need={need} onClose={close} />
      ) : open === "no" ? (
        <ReasonForm
          label="Qué le respondes"
          help={`Lo lee solo ${person}.`}
          action="Responder"
          change={decline}
          onSend={(reason) => decline.mutate({ id, version, reason })}
          onClose={close}
        />
      ) : (
        <div className="flex flex-wrap gap-3">
          {need.status === "WAITING" && (
            <>
              <Button
                aria-label={`Elegir qué se le entrega a ${person}`}
                onClick={() => setOpen("gift")}
              >
                Elegir qué se le entrega
              </Button>
              <Button
                variant="outline"
                aria-label={`Elegir del inventario para ${person}`}
                onClick={() => setOpen("store")}
              >
                Elegir del inventario
              </Button>
              <Button
                variant="outline"
                aria-label={`No podemos ayudar a ${person}`}
                onClick={() => setOpen("no")}
              >
                No podemos ayudar
              </Button>
            </>
          )}
          {need.prepared && need.status === "ASSIGNED" && (
            <Link
              to="/administracion/inventario"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Entregar en el inventario
            </Link>
          )}
          {need.ready && (
            <Button variant="go" onClick={() => setOpen("hand")}>
              Ya se entregó
            </Button>
          )}
          {need.status === "ASSIGNED" && (
            <ConfirmAction
              label="Liberar"
              message={`${person} vuelve a la lista de espera y le avisamos. Lo que era para esta persona queda disponible.`}
              confirmLabel="Sí, liberar"
              pendingLabel="Guardando…"
              change={release}
              onConfirm={() => release.mutate(need)}
            />
          )}
        </div>
      )}
    </li>
  )
}

function AssignForm({ need, gifts, onClose }: Props & { onClose: () => void }) {
  const fitting = gifts.filter(
    ({ status, expiresOn }) =>
      status === "AVAILABLE" && (need.medicine || !expiresOn)
  )
  const [giftId, setGiftId] = useState(
    fitting.some(({ id }) => id === need.giftId) ? (need.giftId ?? "") : ""
  )
  const assign = useSharingChange(assignGift)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (giftId && !assign.isPending)
      assign.mutate(
        { id: need.id, version: need.version, giftId },
        { onSuccess: onClose }
      )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={`Elegir qué se le entrega a ${need.person ?? "la persona"}`}
      className="max-w-xl space-y-4"
    >
      <LabeledSelect
        label="Donación"
        help={
          fitting.length === 0
            ? "Por ahora no hay donaciones disponibles para esto."
            : "Solo salen las disponibles."
        }
        value={giftId}
        onChange={(event) => {
          setGiftId(event.target.value)
          assign.reset()
        }}
      >
        <option value="">Elige una</option>
        {fitting.map(({ id, title, atChurch }) => (
          <option key={id} value={id}>
            {title}
            {atChurch ? "" : " (todavía no llega)"}
          </option>
        ))}
      </LabeledSelect>
      <FormResult error={assign.error} />
      <FormActions
        label={assign.isPending ? "Guardando…" : "Entregarle esto"}
        disabled={assign.isPending || !giftId}
        onClose={onClose}
      />
    </form>
  )
}

function HandForm({ need, onClose }: { need: AskedNeed; onClose: () => void }) {
  const [seen, setSeen] = useState(false)
  const hand = useSharingChange(handGift)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!hand.isPending)
      hand.mutate(
        { id: need.id, version: need.version, prescriptionSeen: seen },
        { onSuccess: onClose }
      )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={`Entregar a ${need.person ?? "la persona"}`}
      className="max-w-xl space-y-4"
    >
      <p>
        Confirma que {need.person ?? "la persona"} ya recibió «{need.gift}».
      </p>
      {need.prescription && (
        <Check
          label="Vi la fórmula médica vigente"
          help="No le tomes foto ni guardes copia."
          checked={seen}
          onChange={(checked) => {
            setSeen(checked)
            hand.reset()
          }}
        />
      )}
      <FormResult error={hand.error} />
      <FormActions
        label={hand.isPending ? "Guardando…" : "Sí, ya se entregó"}
        disabled={hand.isPending || (need.prescription && !seen)}
        onClose={onClose}
      />
    </form>
  )
}
