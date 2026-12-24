import * as React from "react"
import type { LucideIcon } from "lucide-react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type FormFieldProps = Omit<React.ComponentProps<"input">, "className"> & {
  label: string
  hint?: string
  error?: string | null
  icon?: LucideIcon
  inputClassName?: string
}

export function FormField({
  label,
  hint,
  error,
  icon: Icon,
  id,
  name,
  required,
  inputClassName,
  ...inputProps
}: FormFieldProps) {
  const fieldId = id ?? name
  const message = error ?? hint
  const messageId = message && fieldId ? `${fieldId}-message` : undefined

  return (
    <div className="space-y-2">
      <label htmlFor={fieldId} className="text-sm font-medium text-foreground">
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </label>
      <div className="relative">
        {Icon ? (
          <Icon
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
        ) : null}
        <Input
          id={fieldId}
          name={name}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={messageId}
          className={cn("h-10", Icon && "pl-9", inputClassName)}
          {...inputProps}
        />
      </div>
      {message ? (
        <p
          id={messageId}
          className={cn(
            "text-xs",
            error ? "text-[#B43B37]" : "text-muted-foreground"
          )}
        >
          {message}
        </p>
      ) : null}
    </div>
  )
}
