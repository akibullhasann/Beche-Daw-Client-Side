import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import type { Category } from "@/components/home/categories-section"
import { ListingCard } from "@/components/listings/listing-card"
import { StatusNotice } from "@/components/status-notice"
import { loadListings } from "@/lib/listings"
import { loadPublic } from "@/lib/load-public"

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [allListings, categories] = await Promise.all([
    loadListings(),
    loadPublic<Category[]>("/categories"),
  ])
  const category = categories?.find((item) => item._id === id)
  // Keep only the items that belong to this category.
  const listings = allListings?.filter((listing) => listing.categoryId === id)

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/categories"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All categories
      </Link>

      {!categories || !listings ? (
        <StatusNotice tone="error" className="mt-6">
          Could not load this category. Please try again.
        </StatusNotice>
      ) : !category ? (
        <StatusNotice tone="error" className="mt-6">
          We could not find this category.
        </StatusNotice>
      ) : (
        <>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {category.name}
          </h1>
          {listings.length === 0 && (
            <StatusNotice className="mt-6">
              No items in this category yet.
            </StatusNotice>
          )}
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard
                key={listing._id}
                listing={listing}
                category={category.name}
              />
            ))}
          </div>
        </>
      )}
    </main>
  )
}
