import type { Category } from "@/components/home/categories-section"
import { ListingCard } from "@/components/listings/listing-card"
import { StatusNotice } from "@/components/status-notice"
import { categoryLabel } from "@/lib/categories"
import { loadListings } from "@/lib/listings"
import { loadPublic } from "@/lib/load-public"

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string | string[] }>
}) {
  // The navbar search box opens this page with ?search=...
  const search = String((await searchParams).search ?? "")
  const [allListings, categories] = await Promise.all([
    loadListings(),
    loadPublic<Category[]>("/categories"),
  ])
  const listings = allListings?.filter((listing) =>
    listing.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        Browse Listings
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {search ? `Results for "${search}"` : "Pre-owned items for sale now."}
      </p>

      {!listings && (
        <StatusNotice tone="error" className="mt-6">
          Could not load listings. Please try again.
        </StatusNotice>
      )}
      {listings?.length === 0 && (
        <StatusNotice className="mt-6">No listings found.</StatusNotice>
      )}

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {listings?.map((listing) => (
          <ListingCard
            key={listing._id}
            listing={listing}
            category={
              categories?.find((item) => item._id === listing.categoryId)
                ?.name ?? categoryLabel(listing.categoryId)
            }
          />
        ))}
      </div>
    </main>
  )
}
