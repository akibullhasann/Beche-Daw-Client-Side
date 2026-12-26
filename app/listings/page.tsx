import type { Category } from "@/components/home/categories-section"
import {
  ListingBrowser,
  type SearchParams,
} from "@/components/listings/listing-browser"
import { loadPublic } from "@/lib/load-public"

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const categories = await loadPublic<Category[]>("/categories")

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        Browse Listings
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Pre-owned items for sale now.
      </p>
      <ListingBrowser
        path="/listings"
        searchParams={await searchParams}
        categories={categories ?? []}
      />
    </main>
  )
}
