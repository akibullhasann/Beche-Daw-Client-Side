"use client"

import Link from "next/link"
import { ShoppingCart } from "lucide-react"

import { useCart } from "@/lib/cart"

// Cart icon for the navbar, with the number of items.
export function CartLink({ onClick }: { onClick?: () => void }) {
  const ids = useCart()

  return (
    <Link
      href="/cart"
      onClick={onClick}
      aria-label={`Cart, ${ids.length} ${ids.length === 1 ? "item" : "items"}`}
      className="relative ml-auto inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:ml-0"
    >
      <ShoppingCart className="size-5" aria-hidden="true" />
      {ids.length > 0 && (
        <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground">
          {ids.length}
        </span>
      )}
    </Link>
  )
}
