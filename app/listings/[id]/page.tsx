import { headers } from "next/headers"
import Link from "next/link"
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Eye,
  MapPin,
  ShieldCheck,
} from "lucide-react"

import { AddToCartButton } from "@/components/cart/add-to-cart-button"
import { ListingGallery } from "@/components/listings/listing-gallery"
import { StarRating } from "@/components/star-rating"
import { StatusNotice } from "@/components/status-notice"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { UserAvatar } from "@/components/user-avatar"
import { WishlistButton } from "@/components/wishlist/wishlist-button"
import { auth } from "@/lib/auth"
import { categoryLabel } from "@/lib/categories"
import { loadListing } from "@/lib/listings"
import { formatOrderDate, formatPrice } from "@/lib/orders"

const SAFETY_TIPS = [
  "Meet safely, in a public place.",
  "Check the item before you accept it.",
  "Pay securely through Bechedaw only.",
]

export default async function ListingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [listing, session] = await Promise.all([
    loadListing(id),
    auth.api.getSession({ headers: await headers() }),
  ])

  const backLink = (
    <Link
      href="/listings"
      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back to listings
    </Link>
  )

  if (!listing) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {backLink}
        <StatusNotice tone="error" className="mt-5">
          We could not find this item. It may be sold or no longer available.
        </StatusNotice>
      </main>
    )
  }

  const category = listing.categoryName ?? categoryLabel(listing.categoryId)
  const postedDate = formatOrderDate(listing.createdAt)
  const sellerName =
    listing.seller?.businessName || listing.seller?.name || "Seller"
  const sellerRating = listing.sellerRating
  const isOwnListing = session?.user.id === listing.sellerId

  const details = [
    ["Condition", listing.condition],
    ["Category", category],
    ["Location", listing.location],
    ["Posted", postedDate],
    ["Listing ID", listing._id],
  ]

  const buyButtons = (
    <div className="grid grid-cols-2 gap-3">
      <AddToCartButton
        listingId={listing._id}
        className="h-12 w-full rounded-xl text-base font-semibold"
      />
      <Button
        className="h-12 w-full rounded-xl text-base font-semibold"
        render={<Link href={`/checkout/${listing._id}`} />}
        nativeButton={false}
      >
        Buy Now
      </Button>
    </div>
  )

  return (
    <main>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {backLink}

        <div className="mt-5 grid gap-8 lg:grid-cols-5 lg:gap-10">
          <div className="lg:col-span-3">
            <ListingGallery
              images={listing.images ?? []}
              title={listing.title}
            />
          </div>

          <div className="space-y-5 lg:col-span-2">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="capitalize">
                {listing.condition}
              </Badge>
              <span className="text-sm text-muted-foreground">{category}</span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-balance text-foreground sm:text-3xl">
              {listing.title}
            </h1>
            <p className="text-3xl font-bold text-foreground">
              {formatPrice(listing.price)}
            </p>

            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <MapPin className="size-4" aria-hidden="true" />
                {listing.location}
              </li>
              <li className="flex items-center gap-1.5">
                <CalendarDays className="size-4" aria-hidden="true" />
                Posted {postedDate}
              </li>
              <li className="flex items-center gap-1.5">
                <Eye className="size-4" aria-hidden="true" />
                {listing.views} {listing.views === 1 ? "view" : "views"}
              </li>
            </ul>

            <Card>
              <CardContent className="flex items-center gap-3">
                <UserAvatar
                  name={sellerName}
                  image={listing.seller?.profileImage}
                  className="size-11"
                />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Sold by</p>
                  <p className="truncate font-semibold text-foreground">
                    {sellerName}
                  </p>
                  {sellerRating ? (
                    <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                      <StarRating rating={sellerRating.average} />
                      {sellerRating.average} ({sellerRating.count}{" "}
                      {sellerRating.count === 1 ? "review" : "reviews"})
                    </div>
                  ) : (
                    <p className="mt-1 text-xs text-muted-foreground">
                      No ratings yet
                    </p>
                  )}
                </div>
                {listing.seller?.sellerStatus === "approved" && (
                  <span className="ml-auto flex shrink-0 items-center gap-1 text-xs font-medium text-primary">
                    <BadgeCheck className="size-4" aria-hidden="true" />
                    Verified seller
                  </span>
                )}
              </CardContent>
              {listing.seller?.businessDescription && (
                <CardContent className="text-sm break-words whitespace-pre-line text-muted-foreground">
                  {listing.seller.businessDescription}
                </CardContent>
              )}
            </Card>

            {isOwnListing ? (
              <StatusNotice>This is your own listing.</StatusNotice>
            ) : (
              <>
                <div className="hidden lg:block">{buyButtons}</div>
                <WishlistButton listingId={listing._id} withText />
              </>
            )}
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-5 lg:gap-10">
          <div className="space-y-8 lg:col-span-3">
            <section>
              <h2 className="text-lg font-semibold text-foreground">
                Description
              </h2>
              <p className="mt-2 leading-7 break-words whitespace-pre-line text-muted-foreground">
                {listing.description}
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">
                Product details
              </h2>
              <dl className="mt-3 divide-y border-y text-sm">
                {details.map(([label, value]) => (
                  <div key={label} className="flex gap-4 py-3">
                    <dt className="w-28 shrink-0 text-muted-foreground">
                      {label}
                    </dt>
                    <dd className="min-w-0 font-medium break-words text-foreground first-letter:uppercase">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          <section className="self-start rounded-xl bg-brand-soft p-5 lg:col-span-2">
            <h2 className="flex items-center gap-2 font-semibold text-foreground">
              <ShieldCheck className="size-5 text-primary" aria-hidden="true" />
              Safety tips
            </h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
              {SAFETY_TIPS.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* On phones the buttons stay at the bottom. The right space is for the chat button. */}
      {!isOwnListing && (
        <div className="sticky bottom-0 z-30 border-t bg-background py-3 pr-20 pl-4 lg:hidden">
          {buyButtons}
        </div>
      )}
    </main>
  )
}
