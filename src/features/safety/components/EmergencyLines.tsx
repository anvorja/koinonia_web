const lines = [
  { number: "123", label: "Emergencias" },
  { number: "141", label: "ICBF, para proteger a un menor de edad" },
  { number: "155", label: "Orientación por violencia contra las mujeres" },
]

/** The church is not an emergency service, and says so before anything else. */
export function EmergencyLines() {
  return (
    <section className="max-w-2xl space-y-3 rounded-panel bg-secondary p-5 text-secondary-foreground">
      <h2 className="text-lg font-semibold">
        Si alguien está en peligro ahora, llama primero
      </h2>
      <ul className="space-y-1">
        {lines.map(({ number, label }) => (
          <li key={number}>
            <a
              href={`tel:${number}`}
              className="inline-flex min-h-12 items-center gap-3 rounded-lg underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="w-9 shrink-0 text-lg font-bold tabular-nums">
                {number}
              </span>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
