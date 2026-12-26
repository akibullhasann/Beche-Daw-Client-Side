import * as React from "react"

import { cn } from "@/lib/utils"

// Fades content in as it scrolls into view. Off when the user prefers less motion.
export const FADE_IN =
  "motion-safe:animate-in fade-in slide-in-from-bottom-4 fill-mode-both motion-safe:[animation-timeline:view()] motion-safe:[animation-range:entry_0%_entry_40%]"

// Same spacing, heading and scroll animation for every home page section.
export function HomeSection({
  title,
  description,
  action,
  className,
  children,
}: {
  title: string
  description: string
  action?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <section className={cn("py-12 sm:py-16", className)}>
      <div className={cn("mx-auto max-w-7xl px-4 sm:px-6 lg:px-8", FADE_IN)}>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {title}
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              {description}
            </p>
          </div>
          {action}
        </div>
        {children}
      </div>
    </section>
  )
}
