import type { Category } from "@/components/home/categories-section"
import { ListingForm } from "@/components/listings/listing-form"
import { StatusNotice } from "@/components/status-notice"
import { loadPublic } from "@/lib/load-public"

export default async function CreateListingPage() {
  const categories = await loadPublic<Category[]>("/categories")
  if (!categories) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <StatusNotice tone="error">
          Could not load categories. Please try again.
        </StatusNotice>
      </main>
    )
  }

  return <ListingForm categories={categories} />
}
