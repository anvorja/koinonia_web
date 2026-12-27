import { Phone } from "lucide-react"
import { Link } from "react-router"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { endContact } from "@/features/talents/api/contacts"
import type { Contact } from "@/features/talents/api/contacts"
import { AnswerContact } from "@/features/talents/components/AnswerContact"
import { ServiceResult } from "@/features/talents/components/ServiceResult"
import { useContactChange } from "@/features/talents/hooks/useContacts"
import { contactState } from "@/features/talents/labels"
import { dayOf, formatDate } from "@/lib/dates"

const link =
  "inline-flex min-h-12 items-center gap-2 rounded-lg font-semibold text-secondary-foreground underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

export function ContactItem({ contact }: { contact: Contact }) {
  const end = useContactChange(endContact)
  const name = contact.displayName ?? "Sin nombre"
  const waiting = contact.status === "PENDING"
  const accepted = contact.status === "ACCEPTED"
  return (
    <li className="space-y-4 py-5">
      <div className="max-w-prose space-y-1">
        <h3 className="text-lg font-semibold break-words">{name}</h3>
        <p className="font-medium">{contactState(contact)}</p>
        <p className="text-muted-foreground">
          {contact.sent ? "Le escribiste" : "Te escribió"} por «{contact.talent}
          » el {formatDate(dayOf(contact.createdAt))}.
        </p>
        <p className="break-words whitespace-pre-line">{contact.message}</p>
        {contact.answer && (
          <p className="font-medium break-words whitespace-pre-line">
            Respuesta: {contact.answer}
          </p>
        )}
        {contact.phone && (
          <a href={`tel:${contact.phone}`} className={link}>
            <Phone aria-hidden className="size-5" />
            {contact.phone}
          </a>
        )}
        {accepted && !contact.phone && (
          <p className="text-muted-foreground">
            {contact.accountId
              ? "No comparte su teléfono."
              : "Ya no muestra su perfil en la comunidad."}
          </p>
        )}
        {accepted && (
          <p className="text-muted-foreground">
            {contact.sharing
              ? "Esta persona ve tu teléfono."
              : "Esta persona no ve tu teléfono."}
          </p>
        )}
      </div>
      {(accepted || contact.status === "ENDED") && (
        <ServiceResult contact={contact} name={name} />
      )}
      <div className="flex flex-wrap items-center gap-3">
        {waiting && !contact.sent && (
          <AnswerContact contact={contact} name={name} />
        )}
        {waiting && contact.sent && (
          <ConfirmAction
            label="Retirar solicitud"
            message={`${name} ya no podrá responderte.`}
            confirmLabel="Sí, retirar"
            pendingLabel="Retirando…"
            change={end}
            onConfirm={() => end.mutate(contact.id)}
          />
        )}
        {accepted && (
          <ConfirmAction
            label="Terminar contacto"
            message="Ninguno de los dos verá el teléfono del otro. Si alguien ya lo anotó, no podemos borrarlo de allí."
            confirmLabel="Sí, terminar"
            pendingLabel="Terminando…"
            change={end}
            onConfirm={() => end.mutate(contact.id)}
          />
        )}
        {contact.accountId && (
          <Link
            to={`/comunidad/personas/${contact.accountId}`}
            className={link}
          >
            Ver el perfil de {name}
          </Link>
        )}
      </div>
    </li>
  )
}
