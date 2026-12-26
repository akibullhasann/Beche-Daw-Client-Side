import Link from "next/link"

import { Button } from "@/components/ui/button"

// Previous and Next buttons. Shows nothing when there is only one page.
export function Pagination({
  page,
  totalPages,
  getHref,
}: {
  page: number
  totalPages: number
  getHref: (page: number) => string
}) {
  if (totalPages <= 1) return null

  return (
    <nav
      aria-label="Pages"
      className="mt-8 flex items-center justify-center gap-4 text-sm"
    >
      {page > 1 && (
        <Button
          variant="outline"
          render={<Link href={getHref(page - 1)} />}
          nativeButton={false}
        >
          Previous
        </Button>
      )}
      <span className="text-muted-foreground">
        Page {page} of {totalPages}
      </span>
      {page < totalPages && (
        <Button
          variant="outline"
          render={<Link href={getHref(page + 1)} />}
          nativeButton={false}
        >
          Next
        </Button>
      )}
    </nav>
  )
}
