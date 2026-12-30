import { Mail, MapPin, MessageCircle, Phone } from "lucide-react"
import type { ReactNode } from "react"
import { buttonVariants } from "@/components/ui/button"
import type { Church } from "@/features/welcome/api/church"
import { useChurchGroup } from "@/features/welcome/hooks/useChurch"

const digits = (number: string) => number.replace(/\D/g, "")

export function Contact({ church }: { church: Church }) {
  const group = useChurchGroup()
  const link = group.data?.link
  const map = encodeURIComponent(`${church.name}, ${church.address}, Colombia`)
  return (
    <div className="space-y-6">
      <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
        <Way
          icon={<Phone aria-hidden />}
          label="Teléfono"
          href={`tel:+57${digits(church.phone)}`}
        >
          {church.phone}
        </Way>
        <Way
          icon={<MessageCircle aria-hidden />}
          label="WhatsApp"
          href={`https://wa.me/${digits(church.whatsapp)}`}
        >
          {church.whatsapp}
        </Way>
        <Way
          icon={<Mail aria-hidden />}
          label="Correo"
          href={`mailto:${church.email}`}
        >
          {church.email}
        </Way>
        <Way
          icon={<MapPin aria-hidden />}
          label="Cómo llegar"
          href={`https://www.google.com/maps/dir/?api=1&destination=${map}`}
        >
          {church.address}
        </Way>
      </ul>
      <div className="max-w-prose space-y-3">
        <p>
          En Facebook están las prédicas y «Palabra y Café», el devocional
          diario del pastor {church.pastor}.
        </p>
        <div className="flex flex-wrap gap-3">
          {church.networks.map(({ name, link }) => (
            <Outside key={name} href={link}>
              {name}
            </Outside>
          ))}
          <Outside href={church.website}>Página web</Outside>
        </div>
      </div>
      {link && (
        <div className="max-w-prose space-y-3">
          <h3 className="text-lg font-semibold">
            Grupo de WhatsApp de la iglesia
          </h3>
          <p>
            Un administrador del grupo aprueba las solicitudes. Las demás
            personas del grupo verán tu número de celular.
          </p>
          <Outside href={link}>Pedir entrar al grupo</Outside>
        </div>
      )}
    </div>
  )
}

function Way({
  icon,
  label,
  href,
  children,
}: {
  icon: ReactNode
  label: string
  href: string
  children: string
}) {
  const outside = href.startsWith("https")
  return (
    <li>
      <a
        href={href}
        {...(outside && { target: "_blank", rel: "noreferrer" })}
        className="flex min-h-14 items-center gap-4 rounded-lg outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"
      >
        {icon}
        <span className="min-w-0">
          <span className="block text-sm text-muted-foreground">{label}</span>
          <span className="block font-medium break-words">{children}</span>
        </span>
      </a>
    </li>
  )
}

function Outside({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={buttonVariants({ variant: "secondary" })}
    >
      {children}
    </a>
  )
}
