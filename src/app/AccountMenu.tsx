import { Menu } from "@base-ui/react/menu"
import { useMutation } from "@tanstack/react-query"
import {
  BookOpen,
  Check,
  LogOut,
  Monitor,
  Moon,
  Sun,
  UserRound,
} from "lucide-react"
import type { ReactElement } from "react"
import { Link } from "react-router"
import { useAuth } from "@/hooks/useAuth"
import { useTheme } from "@/hooks/useTheme"
import type { ThemePreference } from "@/lib/theme"
import { roleNames } from "@/lib/people"

const themes = [
  { value: "light", label: "Claro", Icon: Sun },
  { value: "dark", label: "Oscuro", Icon: Moon },
  { value: "system", label: "Usar tema del dispositivo", Icon: Monitor },
] satisfies { value: ThemePreference; label: string; Icon: typeof Sun }[]

const item =
  "flex min-h-11 desk:min-h-8 cursor-default items-center gap-3 rounded-control px-3 outline-none select-none data-highlighted:bg-muted"

/** Who is signed in, the theme and the way out, from any page. */
export function AccountMenu({
  trigger,
  side,
}: {
  trigger: ReactElement
  side: "top" | "bottom"
}) {
  const { account, email, signOut } = useAuth()
  const { preference, setPreference } = useTheme()
  const leave = useMutation({ mutationFn: signOut })
  return (
    <Menu.Root>
      <Menu.Trigger render={trigger} />
      <Menu.Portal>
        <Menu.Positioner
          side={side}
          align={side === "top" ? "start" : "end"}
          sideOffset={6}
          className="z-20"
        >
          <Menu.Popup className="w-72 rounded-panel border bg-popover p-1.5 text-popover-foreground shadow-[0_0.75rem_2rem_-0.5rem_rgb(0_0_0/0.35)] outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:transition-opacity motion-safe:duration-100">
            <div className="px-3 py-2 leading-snug">
              <p className="font-semibold break-words">
                {account?.displayName ?? "Tu cuenta"}
              </p>
              {email && (
                <p className="text-sm break-words text-muted-foreground">
                  {email}
                </p>
              )}
              {account && (
                <p className="text-sm text-muted-foreground">
                  {roleNames(account)}
                </p>
              )}
            </div>
            <Menu.Separator className="my-1.5 h-px bg-border" />
            <Menu.Item className={item} render={<Link to="/perfil" />}>
              <UserRound aria-hidden className="size-4" />
              Perfil
            </Menu.Item>
            <Menu.Item className={item} render={<Link to="/perfil/manual" />}>
              <BookOpen aria-hidden className="size-4" />
              Manual de usuario
            </Menu.Item>
            <Menu.Separator className="my-1.5 h-px bg-border" />
            <Menu.RadioGroup
              value={preference}
              onValueChange={(value) => setPreference(value)}
            >
              <Menu.GroupLabel className="px-3 py-1 text-sm text-muted-foreground">
                Apariencia
              </Menu.GroupLabel>
              {themes.map(({ value, label, Icon }) => (
                <Menu.RadioItem key={value} value={value} className={item}>
                  <Icon aria-hidden className="size-4" />
                  <span className="flex-1">{label}</span>
                  <Menu.RadioItemIndicator>
                    <Check aria-hidden className="size-4 text-link" />
                  </Menu.RadioItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
            <Menu.Separator className="my-1.5 h-px bg-border" />
            <Menu.Item
              className={item}
              closeOnClick={false}
              disabled={leave.isPending}
              onClick={() => leave.mutate()}
            >
              <LogOut aria-hidden className="size-4" />
              Cerrar sesión
            </Menu.Item>
            {leave.error && (
              <p role="alert" className="px-3 py-2 text-destructive">
                {leave.error.message}
              </p>
            )}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
