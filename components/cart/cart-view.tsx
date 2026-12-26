"use client"

import Image from "next/image"
import Link from "next/link"
import { Lock } from "lucide-react"

import { StatusNotice } from "@/components/status-notice"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { removeFromCart, useCart } from "@/lib/cart"
import type { Listing } from "@/lib/listings"
import { formatPrice } from "@/lib/orders"

// Shows the cart items and one Checkout button that pays for all of them.
export function CartView({ listings }: { listings: Listing[] }) {
  const ids = useCart()
  const available = listings.filter((listing) => ids.includes(listing._id))
  const total = available.reduce((sum, listing) => sum + listing.price, 0)

  if (ids.length === 0) {
    return (
      <div className="mt-6 space-y-4">
        <StatusNotice>Your cart is empty.</StatusNotice>
        <Button render={<Link href="/listings" />} nativeButton={false}>
          Browse Listings
        </Button>
      </div>
    )
  }

  return (
    <>
      <ul className="mt-6 space-y-4">
        {ids.map((id) => {
          const listing = listings.find((item) => item._id === id)
          return (
            <li key={id}>
              <Card>
                <CardContent className="flex flex-wrap items-center gap-4">
                  {listing ? (
                    <>
                      <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {listing.images?.[0] && (
                          <Image
                            src={listing.images[0]}
                            alt=""
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/listings/${id}`}
                          className="line-clamp-2 font-semibold text-foreground hover:underline"
                        >
                          {listing.title}
                        </Link>
                        <p className="mt-1 text-lg font-bold text-foreground">
                          {formatPrice(listing.price)}
                        </p>
                      </div>
                    </>
                  ) : (
                    <p className="min-w-0 flex-1 text-muted-foreground">
                      This item is sold or no longer available.
                    </p>
                  )}
                  <div className="flex w-full justify-end gap-2 sm:w-auto">
                    <Button
                      variant="outline"
                      aria-label={`Remove ${listing?.title ?? "unavailable item"}`}
                      onClick={() => removeFromCart([id])}
                    >
                      Remove
                    </Button>
                    {listing && (
                      <Button
                        variant="outline"
                        render={<Link href={`/checkout/${id}`} />}
                        nativeButton={false}
                      >
                        Buy Now
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </li>
          )
        })}
      </ul>

      {available.length > 0 && (
        <form action="/api/checkout_sessions" method="POST" className="mt-6">
          <input type="hidden" name="fromCart" value="1" />
          {available.map((listing) => (
            <input
              key={listing._id}
              type="hidden"
              name="listingId"
              value={listing._id}
            />
          ))}
          <div className="flex items-center justify-between border-t pt-4 font-semibold text-foreground">
            <span>Total</span>
            <span className="text-lg">{formatPrice(total)}</span>
          </div>
          <Button
            type="submit"
            className="mt-4 h-12 w-full rounded-xl text-base font-semibold"
          >
            <Lock className="size-4" aria-hidden="true" />
            Checkout
          </Button>
        </form>
      )}
    </>
  )
}
