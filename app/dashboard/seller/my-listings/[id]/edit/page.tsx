import { DashboardPageHeader } from "@/components/dashboard-page-header"
import type { Category } from "@/components/home/categories-section"
import { ListingForm } from "@/components/listings/listing-form"
import { StatusNotice } from "@/components/status-notice"
import { forwardToExpress } from "@/lib/forward-to-express"
import type { SellerListing } from "@/lib/listings"
import { loadPublic } from "@/lib/load-public"

// The signed-in seller's own listings. Returns null if they could not be loaded.
async function loadMyListings(): Promise<SellerListing[] | null> {
  try {
    const response = await forwardToExpress("/listings/mine")
    const payload: { data?: SellerListing[] } = await response.json()
    return payload.data ?? null
  } catch (error) {
    console.error("Could not load seller listings", error)
    return null
  }
}

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [categories, listings] = await Promise.all([
    loadPublic<Category[]>("/categories"),
    loadMyListings(),
  ])
  const listing = listings?.find((item) => item._id === id)

  if (categories && listing && listing.status !== "sold") {
    return <ListingForm categories={categories} listing={listing} />
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <DashboardPageHeader
        title="Edit listing"
        backHref="/dashboard/seller/my-listings"
        backLabel="My Listings"
      />
      <StatusNotice tone="error" className="mt-6">
        {!categories || !listings
          ? "Could not load this listing. Please try again."
          : listing
            ? "This item is sold, so it cannot be edited."
            : "We could not find this item in your listings."}
      </StatusNotice>
    </main>
  )
}
