import type { Category } from "@/components/home/categories-section"
import { ListingCard } from "@/components/listings/listing-card"
import { ListingFilters } from "@/components/listings/listing-filters"
import { Pagination } from "@/components/pagination"
import { StatusNotice } from "@/components/status-notice"
import { categoryLabel } from "@/lib/categories"
import { searchListings } from "@/lib/listings"

export type SearchParams = Record<string, string | string[] | undefined>

// Filters, results and page buttons. The choices are kept in the page address.
// Give categoryId to show one category only.
export async function ListingBrowser({
  path,
  searchParams,
  categories,
  categoryId,
}: {
  path: string
  searchParams: SearchParams
  categories: Category[]
  categoryId?: string
}) {
  // Keep only the values that are filled in.
  const filters: Record<string, string> = {}
  for (const [name, value] of Object.entries(searchParams)) {
    if (typeof value === "string" && value) filters[name] = value
  }
  if (categoryId) filters.category = categoryId

  const result = await searchListings({ page: "1", ...filters })
  const { data: listings, meta } = result ?? {}

  return (
    <>
      <ListingFilters
        // A new key fills the form again when the address changes.
        key={JSON.stringify(filters)}
        path={path}
        filters={filters}
        categories={categoryId ? undefined : categories}
      />

      {!listings || !meta ? (
        <StatusNotice tone="error" className="mt-6">
          {result?.error ?? "Could not load listings. Please try again."}
        </StatusNotice>
      ) : listings.length === 0 ? (
        <StatusNotice className="mt-6">No listings found.</StatusNotice>
      ) : (
        <>
          <p className="mt-6 text-sm text-muted-foreground">
            {meta.total} {meta.total === 1 ? "item" : "items"} found
          </p>
          <div className="mt-3 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard
                key={listing._id}
                listing={listing}
                category={
                  categories.find((item) => item._id === listing.categoryId)
                    ?.name ?? categoryLabel(listing.categoryId)
                }
              />
            ))}
          </div>
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            getHref={(page) =>
              `${path}?${new URLSearchParams({ ...filters, page: String(page) })}`
            }
          />
        </>
      )}
    </>
  )
}
