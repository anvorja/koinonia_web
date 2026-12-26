import type { TieKind } from "@/features/family/api/family"

export function TieOptions({
  labels,
}: {
  labels: Partial<Record<TieKind, string>>
}) {
  return (
    <>
      <option value="" disabled>
        Elige una opción
      </option>
      {Object.entries(labels).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </>
  )
}
