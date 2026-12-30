const LINK = /(https:\/\/\S+)/

/** A text of the church, with its links ready to open. */
export function LinkedText({ children }: { children: string }) {
  return children.split(LINK).map((part, index) =>
    LINK.test(part) ? (
      <a
        key={index}
        href={part}
        target="_blank"
        rel="noreferrer"
        className="text-link underline underline-offset-4"
      >
        {part}
      </a>
    ) : (
      part
    )
  )
}
