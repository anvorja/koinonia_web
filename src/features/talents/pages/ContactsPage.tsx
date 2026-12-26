import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import type { Contact } from "@/features/talents/api/contacts"
import { ContactItem } from "@/features/talents/components/ContactItem"
import { useContacts } from "@/features/talents/hooks/useContacts"

export function ContactsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Contactos"
        description="Quién te escribió y a quién le escribiste. Tu teléfono solo lo ve quien tú decidas."
      />
      <QueryState
        query={useContacts()}
        empty="Todavía no hay solicitudes. Para escribirle a alguien, búscalo en Talentos."
      >
        {(contacts) => <Groups contacts={contacts} />}
      </QueryState>
      <p className="max-w-prose text-muted-foreground">
        No envíes dinero por adelantado ni compartas claves. Si algo te
        incomoda, abre el perfil de la persona para denunciarla o bloquearla.
      </p>
    </div>
  )
}

function Groups({ contacts }: { contacts: Contact[] }) {
  const waiting = contacts.filter(
    ({ sent, status }) => !sent && status === "PENDING"
  )
  const rest = contacts.filter((contact) => !waiting.includes(contact))
  return (
    <>
      {[
        { title: "Esperan tu respuesta", items: waiting },
        { title: "Las demás", items: rest },
      ]
        .filter(({ items }) => items.length > 0)
        .map(({ title, items }) => (
          <section key={title} className="space-y-4">
            <h2 className="text-xl font-semibold">{title}</h2>
            <ul className="max-w-3xl divide-y rounded-2xl bg-card px-5">
              {items.map((contact) => (
                <ContactItem key={contact.id} contact={contact} />
              ))}
            </ul>
          </section>
        ))}
    </>
  )
}
