import { useId } from "react"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "cn"
import { fieldClass } from "@/components/ui/field"

type Common = { label: string; help?: ReactNode }

function Labeled({
  id,
  label,
  help,
  children,
}: Common & { id: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      {children}
      {help && (
        <p id={`${id}-help`} className="text-muted-foreground">
          {help}
        </p>
      )}
    </div>
  )
}

export function LabeledInput({
  label,
  help,
  ...input
}: Common & ComponentProps<"input">) {
  const id = useId()
  return (
    <Labeled id={id} label={label} help={help}>
      <input
        id={id}
        aria-describedby={help ? `${id}-help` : undefined}
        className={fieldClass}
        {...input}
      />
    </Labeled>
  )
}

export function LabeledTextarea({
  label,
  help,
  ...input
}: Common & ComponentProps<"textarea">) {
  const id = useId()
  return (
    <Labeled id={id} label={label} help={help}>
      <textarea
        id={id}
        rows={4}
        aria-describedby={help ? `${id}-help` : undefined}
        className={cn(fieldClass, "h-auto py-3 desk:h-auto")}
        {...input}
      />
    </Labeled>
  )
}

export function LabeledSelect({
  label,
  help,
  ...input
}: Common & ComponentProps<"select">) {
  const id = useId()
  return (
    <Labeled id={id} label={label} help={help}>
      <select
        id={id}
        aria-describedby={help ? `${id}-help` : undefined}
        className={fieldClass}
        {...input}
      />
    </Labeled>
  )
}
