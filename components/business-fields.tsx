import { FormField } from "@/components/form-field"
import { Textarea } from "@/components/ui/textarea"

// Business name and description inputs, for the seller application and profile.
export function BusinessFields({
  name,
  description,
  onNameChange,
  onDescriptionChange,
  required,
  disabled,
}: {
  name: string
  description: string
  onNameChange: (value: string) => void
  onDescriptionChange: (value: string) => void
  required?: boolean
  disabled?: boolean
}) {
  return (
    <>
      <FormField
        label="Business name"
        name="businessName"
        required={required}
        maxLength={100}
        value={name}
        onChange={(event) => onNameChange(event.target.value)}
        disabled={disabled}
      />
      <div className="space-y-2">
        <label
          htmlFor="businessDescription"
          className="text-sm font-medium text-foreground"
        >
          Business description
          {required && <span className="ml-1 text-destructive">*</span>}
        </label>
        <Textarea
          id="businessDescription"
          required={required}
          maxLength={1000}
          placeholder="What do you sell?"
          value={description}
          onChange={(event) => onDescriptionChange(event.target.value)}
          disabled={disabled}
        />
      </div>
    </>
  )
}
