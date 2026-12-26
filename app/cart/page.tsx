import { CartView } from "@/components/cart/cart-view"
import { StatusNotice } from "@/components/status-notice"
import { loadListings } from "@/lib/listings"

export default async function CartPage({
  searchParams,
}: {
  searchParams: Promise<{ failed?: string }>
}) {
  const { failed } = await searchParams
  const listings = await loadListings()

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        My Cart
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Pay for everything together, or buy one item.
      </p>

      {failed && (
        <StatusNotice tone="error" className="mt-6">
          Checkout could not start. An item may be sold or be your own listing.
          Remove it and try again.
        </StatusNotice>
      )}

      {listings ? (
        <CartView listings={listings} />
      ) : (
        <StatusNotice tone="error" className="mt-6">
          Could not load your cart. Please try again.
        </StatusNotice>
      )}
    </main>
  )
}
