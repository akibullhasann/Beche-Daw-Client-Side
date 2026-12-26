import Image from "next/image"
import Link from "next/link"

import { StatusNotice } from "@/components/status-notice"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { loadListings } from "@/lib/listings"
import { formatPrice } from "@/lib/orders"

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string | string[] }>
}) {
  // The navbar search box opens this page with ?search=...
  const search = String((await searchParams).search ?? "")
  const allListings = await loadListings()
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
          <Card key={listing._id} className="overflow-hidden pt-0">
            <div className="relative aspect-[4/3] bg-muted">
              {listing.images?.[0] && (
                <Image
                  src={listing.images[0]}
                  alt={listing.title}
                  fill
                  unoptimized
                  className="object-cover"
                />
              )}
            </div>
            <CardContent className="space-y-3">
              <h2 className="line-clamp-2 font-semibold text-foreground">
                {listing.title}
              </h2>
              <p className="text-lg font-semibold text-foreground">
                {formatPrice(listing.price)}
              </p>
              <p className="text-sm text-muted-foreground">
                <span className="capitalize">{listing.condition}</span> ·{" "}
                {listing.location}
              </p>
              <Button
                className="w-full"
                render={<Link href={`/checkout/${listing._id}`} />}
                nativeButton={false}
              >
                Buy Now
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  )
}
