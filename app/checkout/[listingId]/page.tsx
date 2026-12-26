import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Lock } from "lucide-react"

import { StatusNotice } from "@/components/status-notice"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { loadListings } from "@/lib/listings"
import { formatPrice } from "@/lib/orders"

// Shows the item and its price before the buyer goes to Stripe to pay.
export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ listingId: string }>
  searchParams: Promise<{ canceled?: string }>
}) {
  const { listingId } = await params
  const { canceled } = await searchParams

  if (canceled) {
    console.log(
      "Order canceled -- continue to shop around and check out when you're ready."
    )
  }

  const listings = await loadListings()
  const listing = listings?.find((item) => item._id === listingId)

  return (
    <main className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <Link
        href="/listings"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        Back to listings
      </Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        Checkout
      </h1>

      {!listing && (
        <StatusNotice tone="error" className="mt-6">
          {listings
            ? "This item is no longer available."
            : "Could not load this item. Please try again."}
        </StatusNotice>
      )}

      {listing && (
        <Card className="mt-6 overflow-hidden pt-0">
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
          <CardContent className="space-y-4">
            <div>
              <h2 className="font-semibold text-foreground">{listing.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                <span className="capitalize">{listing.condition}</span> ·{" "}
                {listing.location}
              </p>
            </div>
            <div className="flex items-center justify-between border-t pt-4 font-semibold text-foreground">
              <span>Total</span>
              <span className="text-lg">{formatPrice(listing.price)}</span>
            </div>
            <form action="/api/checkout_sessions" method="POST">
              <input type="hidden" name="listingId" value={listing._id} />
              <section>
                <Button
                  type="submit"
                  role="link"
                  className="group h-12 w-full gap-2 rounded-xl text-base font-semibold shadow-md transition-all hover:shadow-lg"
                >
                  <Lock className="size-4" aria-hidden="true" />
                  Checkout
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Button>
              </section>
            </form>
            <p className="text-center text-xs text-muted-foreground">
              You enter your card and delivery address on Stripe&apos;s secure
              page.
            </p>
          </CardContent>
        </Card>
      )}
    </main>
  )
}
