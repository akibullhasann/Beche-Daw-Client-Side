import * as React from "react"

const PAGE_SIZE = 12 // the same as Browse Listings

// Splits a list that is already loaded into pages.
// Pass the search and filter values, so a change goes back to page 1.
export function usePagination(filters = "") {
  const [page, setPage] = React.useState(1)
  const [lastFilters, setLastFilters] = React.useState(filters)

  if (filters !== lastFilters) {
    setLastFilters(filters)
    setPage(1)
  }

  return function paginate<T>(items: T[]) {
    const totalPages = Math.ceil(items.length / PAGE_SIZE)
    // The last page can disappear, for example after a delete.
    const current = Math.max(1, Math.min(page, totalPages))

    return {
      pageItems: items.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE),
      paging: { page: current, totalPages, onPageChange: setPage },
    }
  }
}
