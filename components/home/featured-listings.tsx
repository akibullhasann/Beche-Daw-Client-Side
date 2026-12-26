import * as React from "react"
import Link from "next/link"

import type { Category } from "@/components/home/categories-section"
import { HomeSection } from "@/components/home/home-section"
import { ListingCard } from "@/components/listings/listing-card"
import { StatusNotice } from "@/components/status-notice"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { categoryLabel } from "@/lib/categories"
import { loadListings } from "@/lib/listings"
import { loadPublic } from "@/lib/load-public"

const GRID = "grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4"

export function FeaturedListings() {
  return (
    <HomeSection
      title="Featured listings"
      description="Good finds picked by our team."
      action={
        <Button
          variant="outline"
          render={<Link href="/listings" />}
          nativeButton={false}
        >
          Browse all
        </Button>
      }
    >
      <React.Suspense
        fallback={
          <div className={GRID}>
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-96 rounded-xl" />
            ))}
          </div>
        }
      >
        <FeaturedGrid />
      </React.Suspense>
    </HomeSection>
  )
}

async function FeaturedGrid() {
  const [listings, categories] = await Promise.all([
    loadListings(),
    loadPublic<Category[]>("/categories"),
  ])
  if (!listings) {
    return (
      <StatusNotice tone="error">
        Could not load listings. Please try again.
      </StatusNotice>
    )
  }

  // Admins choose these with the Feature button in Manage Listings.
  const featured = listings.filter((listing) => listing.isFeatured).slice(0, 8)
  if (featured.length === 0) {
    return <StatusNotice>No featured listings yet.</StatusNotice>
  }

  return (
    <div className={GRID}>
      {featured.map((listing) => (
        <ListingCard
          key={listing._id}
          listing={listing}
          category={
            categories?.find((item) => item._id === listing.categoryId)?.name ??
            categoryLabel(listing.categoryId)
          }
        />
      ))}
    </div>
  )
}
