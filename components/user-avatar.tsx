import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

export function UserAvatar({
  name,
  image,
  className,
}: {
  name: string
  image?: string | null
  className?: string
}) {
  const firstLetter = name.trim().charAt(0).toUpperCase() || "?"

  return (
    <Avatar className={cn("bg-brand-soft text-primary", className)}>
      {image ? <AvatarImage src={image} alt={name} /> : null}
      <AvatarFallback className="bg-brand-soft font-semibold text-primary">
        {firstLetter}
      </AvatarFallback>
    </Avatar>
  )
}
