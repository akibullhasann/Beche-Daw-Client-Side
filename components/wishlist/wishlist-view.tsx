"use client"

import Link from "next/link"

import type { Category } from "@/components/home/categories-section"
import { ListingCard } from "@/components/listings/listing-card"
import { Pagination } from "@/components/pagination"
import { StatusNotice } from "@/components/status-notice"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { WishlistButton } from "@/components/wishlist/wishlist-button"
import { useWishlist } from "@/components/wishlist/wishlist-provider"
import { usePagination } from "@/hooks/use-pagination"
import { authClient } from "@/lib/auth-client"
import { categoryLabel } from "@/lib/categories"

// Shows every saved item with the same card as Browse Listings.
export function WishlistView({ categories }: { categories: Category[] }) {
  const { data: session, isPending } = authClient.useSession()
  const { items, failed, reload } = useWishlist()
  const { pageItems, paging } = usePagination()(items ?? [])

  if (!isPending && !session) {
    return (
      <div className="mt-6 space-y-4">
        <StatusNotice>Log in to see your wishlist.</StatusNotice>
        <Button render={<Link href="/login" />} nativeButton={false}>
          Login
        </Button>
      </div>
    )
  }

  if (!items && failed) {
    return (
      <StatusNotice tone="error" role="alert" className="mt-6">
        <p>Could not load your wishlist.</p>
        <Button
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={() => void reload()}
        >
          Retry
        </Button>
      </StatusNotice>
    )
  }

  if (!items) return <Skeleton className="mt-6 h-40 w-full rounded-xl" />

  if (items.length === 0) {
    return (
      <div className="mt-6 space-y-4">
        <StatusNotice>Your wishlist is empty.</StatusNotice>
        <Button render={<Link href="/listings" />} nativeButton={false}>
          Explore listings
        </Button>
      </div>
    )
  }

  return (
    <>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {pageItems.map(({ listingId, listing }) =>
          listing ? (
            <ListingCard
              key={listingId}
              listing={listing}
              category={
                categories.find((item) => item._id === listing.categoryId)
                  ?.name ?? categoryLabel(listing.categoryId)
              }
            />
          ) : (
            <Card key={listingId}>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  This item is sold or no longer available.
                </p>
                <WishlistButton listingId={listingId} withText />
              </CardContent>
            </Card>
          )
        )}
      </div>
      <Pagination {...paging} />
    </>
  )
}
