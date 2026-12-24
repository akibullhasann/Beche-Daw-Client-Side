import * as React from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"

export function DashboardPageHeader({
  title,
  description,
  backHref = "/dashboard",
  backLabel = "Dashboard",
  action,
}: {
  title: string
  description?: string
  backHref?: string
  backLabel?: string
  action?: React.ReactNode
}) {
  return (
    <div>
      <Button
        variant="ghost"
        size="sm"
        render={<Link href={backHref} />}
        nativeButton={false}
        className="-ml-2"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {backLabel}
      </Button>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {action}
      </div>
    </div>
  )
}
