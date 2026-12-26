/** What was asked and, if there is one, the thanks. As it was written. */
export function PrayerText({
  text,
  thanks,
}: {
  text: string
  thanks: string | null
}) {
  return (
    <>
      <p className="max-w-prose break-words whitespace-pre-line">{text}</p>
      {thanks && (
        <p className="max-w-prose break-words whitespace-pre-line">
          <span className="font-semibold">Agradecimiento: </span>
          {thanks}
        </p>
      )}
    </>
  )
}
