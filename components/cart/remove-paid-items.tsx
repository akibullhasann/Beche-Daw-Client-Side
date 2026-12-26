"use client"

import * as React from "react"

import { removeFromCart } from "@/lib/cart"

// Takes the paid items out of the cart. "items" is listing ids: "id1,id2".
export function RemovePaidItems({ items }: { items: string }) {
  React.useEffect(() => {
    removeFromCart(items.split(","))
  }, [items])

  return null
}
