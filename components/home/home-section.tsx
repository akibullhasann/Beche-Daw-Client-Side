import * as React from "react"

import { FadeIn } from "@/components/fade-in"
import { cn } from "@/lib/utils"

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
      <FadeIn className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
      </FadeIn>
    </section>
  )
}
