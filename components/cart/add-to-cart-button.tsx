"use client"

import Link from "next/link"
import { ShoppingCart } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { addToCart, useCart } from "@/lib/cart"

// Adds one listing to the cart. After that it becomes a link to the cart.
export function AddToCartButton({
  listingId,
  className,
}: {
  listingId: string
  className?: string
}) {
  const ids = useCart()

  if (ids.includes(listingId)) {
    return (
      <Button
        variant="outline"
        className={className}
        render={<Link href="/cart" />}
        nativeButton={false}
      >
        View cart
      </Button>
    )
  }

  return (
    <Button
      variant="outline"
      className={className}
      onClick={() => {
        addToCart(listingId)
        toast.success("Added to cart.")
      }}
    >
      <ShoppingCart className="size-4" aria-hidden="true" />
      Add to cart
    </Button>
  )
}
