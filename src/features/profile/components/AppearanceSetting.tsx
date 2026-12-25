import { Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "@/hooks/useTheme"
import type { ThemePreference } from "@/lib/theme"

const options = [
  { value: "system", label: "Usar tema del dispositivo", Icon: Monitor },
  { value: "light", label: "Claro", Icon: Sun },
  { value: "dark", label: "Oscuro", Icon: Moon },
] satisfies { value: ThemePreference; label: string; Icon: typeof Sun }[]

export function AppearanceSetting() {
  const { preference, setPreference } = useTheme()
  return (
    <fieldset className="max-w-md space-y-4">
      <legend className="text-xl font-semibold">Apariencia</legend>
      <p className="text-muted-foreground">
        Se guarda solo en este dispositivo. En los demás puedes elegir otra.
      </p>
      <div className="divide-y rounded-2xl bg-card px-5">
        {options.map(({ value, label, Icon }) => (
          <label
            key={value}
            className="flex min-h-14 cursor-pointer items-center gap-4 py-3"
          >
            <Icon aria-hidden className="size-5 text-muted-foreground" />
            <span className="flex-1 text-base font-medium">{label}</span>
            <input
              type="radio"
              name="theme"
              value={value}
              checked={preference === value}
              onChange={() => setPreference(value)}
              className="size-5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </label>
        ))}
      </div>
    </fieldset>
  )
}
