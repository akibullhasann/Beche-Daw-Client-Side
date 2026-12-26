import * as React from "react"

import {
  Pagination as PaginationNav,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

// Page buttons. Shows nothing when there is only one page.
// Give getHref when the page is in the address, or onPageChange when it is not.
export function Pagination({
  page,
  totalPages,
  getHref,
  onPageChange,
}: {
  page: number
  totalPages: number
  getHref?: (page: number) => string
  onPageChange?: (page: number) => void
}) {
  if (totalPages <= 1) return null

  function linkTo(target: number) {
    return {
      href: getHref?.(target) ?? "#",
      onClick:
        onPageChange &&
        ((event: React.MouseEvent) => {
          event.preventDefault()
          onPageChange(target)
        }),
    }
  }

  // The first page, the last page and the pages next to the current one.
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1
  )

  return (
    <PaginationNav className="mt-8">
      <PaginationContent>
        {page > 1 && (
          <PaginationItem>
            <PaginationPrevious {...linkTo(page - 1)} />
          </PaginationItem>
        )}
        {pages.map((n, i) => (
          <React.Fragment key={n}>
            {i > 0 && n - pages[i - 1] > 1 && (
              <PaginationItem>
                <PaginationEllipsis />
              </PaginationItem>
            )}
            <PaginationItem>
              <PaginationLink
                {...linkTo(n)}
                isActive={n === page}
                aria-label={`Page ${n}`}
              >
                {n}
              </PaginationLink>
            </PaginationItem>
          </React.Fragment>
        ))}
        {page < totalPages && (
          <PaginationItem>
            <PaginationNext {...linkTo(page + 1)} />
          </PaginationItem>
        )}
      </PaginationContent>
    </PaginationNav>
  )
}
