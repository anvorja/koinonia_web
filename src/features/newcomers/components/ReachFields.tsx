import { Check } from "@/components/ui/check"
import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import type { Channel, Interest } from "@/features/newcomers/api/newcomers"
import {
  channelLabels,
  channels,
  interestLabels,
  interests,
} from "@/features/newcomers/labels"

export type Reach = {
  channel: Channel | ""
  phone: string
  interests: Interest[]
}

/** How to reach someone new, and what they would like. */
export function ReachFields({
  value,
  channelLabel,
  interestsLabel,
  onChange,
}: {
  value: Reach
  channelLabel: string
  interestsLabel: string
  onChange: (value: Reach) => void
}) {
  return (
    <>
      <LabeledSelect
        label={channelLabel}
        value={value.channel}
        onChange={(event) =>
          onChange({ ...value, channel: event.target.value as Channel | "" })
        }
      >
        <option value="">Elige una opción</option>
        {channels.map((channel) => (
          <option key={channel} value={channel}>
            {channelLabels[channel]}
          </option>
        ))}
      </LabeledSelect>
      {value.channel !== "" && value.channel !== "IN_PERSON" && (
        <LabeledInput
          label="Teléfono"
          type="tel"
          maxLength={20}
          help="Lo ve solo quien acompaña."
          value={value.phone}
          onChange={(event) =>
            onChange({ ...value, phone: event.target.value })
          }
        />
      )}
      <fieldset className="space-y-1">
        <legend className="font-medium">{interestsLabel}</legend>
        {interests.map((interest) => (
          <Check
            key={interest}
            label={interestLabels[interest]}
            checked={value.interests.includes(interest)}
            onChange={(checked) =>
              onChange({
                ...value,
                interests: checked
                  ? [...value.interests, interest]
                  : value.interests.filter((each) => each !== interest),
              })
            }
          />
        ))}
      </fieldset>
    </>
  )
}
