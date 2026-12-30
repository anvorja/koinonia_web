/** What each mark means, drawn as on the map. */
export function MapLegend({
  home = true,
  point = false,
}: {
  home?: boolean
  /** Someone chose a place that is not a home. */
  point?: boolean
}) {
  return (
    <ul className="space-y-2">
      {(home || point) && (
        <li className="flex gap-3">
          <span
            aria-hidden
            className="grid h-6 w-5 shrink-0 place-items-center"
          >
            <span className="size-3.5 rounded-full bg-foreground" />
          </span>
          {point
            ? "El punto que elegiste. No se guarda."
            : "Tu casa. Solo la ves tú."}
        </li>
      )}
      <li className="flex gap-3">
        <span aria-hidden className="grid h-6 w-5 shrink-0 place-items-center">
          <span className="size-5 rounded-full border-[1.5px] border-primary bg-primary/35" />
        </span>
        Alguien de la comunidad vive por esta zona, no en ese punto exacto.
      </li>
    </ul>
  )
}
