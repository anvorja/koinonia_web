import type { BackupEvent } from "@/features/backups/api/backups"

export const titles: Record<BackupEvent["kind"], string> = {
  COPY_MADE: "Copia de los datos",
  REQUESTED: "Copia pedida a la app",
  PERMITTED: "Copia permitida",
  REFUSED: "Confirmación que no se pudo comprobar",
  DEVICE_ADDED: "Equipo agregado",
  DEVICE_REMOVED: "Equipo quitado",
}

export const formatSize = (bytes: number) =>
  new Intl.NumberFormat("es-CO", {
    style: "unit",
    unit: bytes < 1_000_000 ? "kilobyte" : "megabyte",
    maximumFractionDigits: 1,
  }).format(bytes / (bytes < 1_000_000 ? 1_000 : 1_000_000))
