import Image from "next/image"
import Link from "next/link"
import { MapPin } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { Listing } from "@/lib/listings"
import { formatPrice } from "@/lib/orders"

export function ListingCard({
  listing,
  category,
}: {
  listing: Listing
  category: string
}) {
  return (
    <Card className="h-full pt-0 transition duration-200 hover:-translate-y-1 hover:shadow-md motion-reduce:transform-none">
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
        <Badge
          variant="secondary"
          className="absolute top-3 left-3 capitalize shadow-sm"
        >
          {listing.condition}
        </Badge>
      </div>
      <CardContent className="flex flex-1 flex-col gap-2">
        <p className="text-xs text-muted-foreground">{category}</p>
        <h3 className="line-clamp-2 text-base font-semibold text-foreground">
          {listing.title}
        </h3>
        <p className="line-clamp-2 text-muted-foreground">
          {listing.description}
        </p>
        <p className="flex items-center gap-1 text-muted-foreground">
          <MapPin className="size-4 shrink-0" aria-hidden="true" />
          {listing.location}
        </p>
        <p className="mt-auto text-lg font-bold text-foreground">
          {formatPrice(listing.price)}
        </p>
        {/* There is no listing details page yet, so this opens the checkout page. */}
        <Button
          className="w-full"
          render={<Link href={`/checkout/${listing._id}`} />}
          nativeButton={false}
        >
          View Details
        </Button>
      </CardContent>
    </Card>
  )
}
