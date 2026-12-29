import { useId } from "react"
import type { ComponentProps } from "react"
import { LabeledInput } from "@/components/ui/labeled"
import { useAreas } from "@/features/territory/hooks/useTerritory"

/** Suggests the official names, and accepts any other: people also live outside Cali. */
export function AreaInput(props: ComponentProps<typeof LabeledInput>) {
  const id = useId()
  const { data } = useAreas()
  return (
    <>
      <LabeledInput maxLength={80} autoComplete="off" list={id} {...props} />
      <datalist id={id}>
        {data?.areas.map(({ code, name }) => (
          <option key={code} value={name} />
        ))}
      </datalist>
    </>
  )
}
