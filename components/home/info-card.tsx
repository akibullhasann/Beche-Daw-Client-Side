import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"

// Icon, title and short text. Used by the home, About and Contact pages.
export function InfoCard({
  icon: Icon,
  title,
  text,
}: {
  icon: LucideIcon
  title: string
  text: ReactNode
}) {
  return (
    <Card className="h-full">
      <CardContent className="space-y-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-brand-soft text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        <p className="leading-6 text-muted-foreground">{text}</p>
      </CardContent>
    </Card>
  )
}
