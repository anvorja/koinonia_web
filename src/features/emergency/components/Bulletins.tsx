import type { Bulletin } from "@/features/emergency/api/emergency"
import { formatDay, formatTime } from "@/lib/dates"

const parts = [
  {
    title: "Lo que dicen las autoridades",
    has: ({ source }: Bulletin) => source !== null,
  },
  {
    title: "Lo que dice la iglesia",
    has: ({ source }: Bulletin) => source === null,
  },
]

/** What an authority said is never mixed with what the church says. */
export function Bulletins({ bulletins }: { bulletins: Bulletin[] }) {
  return parts.map(({ title, has }) => {
    const own = bulletins.filter(has)
    if (own.length === 0) return null
    return (
      <section key={title} className="space-y-2">
        <h3 className="text-lg font-semibold">{title}</h3>
        <ul className="space-y-4">
          {own.map(({ id, text, source, link, at }) => (
            <li key={id} className="max-w-prose space-y-1">
              {source && <p className="font-medium break-words">{source}</p>}
              <p className="break-words whitespace-pre-line">{text}</p>
              <p className="text-muted-foreground">
                {formatDay(at)}, {formatTime(at)}
              </p>
              {link && (
                <a
                  href={link}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="font-semibold break-all text-secondary-foreground underline underline-offset-4"
                >
                  Ver en la página de {source}
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>
    )
  })
}
