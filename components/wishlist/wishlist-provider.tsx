"use client"

import * as React from "react"

import { authClient } from "@/lib/auth-client"
import type { Listing } from "@/lib/listings"

// listing is null when the item is sold or no longer available.
type WishlistItem = { listingId: string; listing: Listing | null }

type Wishlist = {
  items: WishlistItem[] | null // null until it is loaded
  failed: boolean
  reload: () => Promise<void>
}

const WishlistContext = React.createContext<Wishlist>({
  items: null,
  failed: false,
  reload: async () => {},
})

// Any component can read the wishlist with this.
export function useWishlist() {
  return React.useContext(WishlistContext)
}

// Loads the wishlist once for the whole site, so every heart shows the same thing.
export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = authClient.useSession()
  const userId = session?.user.id
  const [items, setItems] = React.useState<WishlistItem[] | null>(null)
  const [failed, setFailed] = React.useState(false)

  const reload = React.useCallback(
    () =>
      fetch("/api/wishlist")
        .then(async (response) => {
          const payload = await response.json()
          if (!response.ok) throw new Error(payload.error)
          setItems(payload.data)
          setFailed(false)
        })
        .catch((error) => {
          console.error("Could not load wishlist", error)
          setFailed(true)
        }),
    []
  )

  React.useEffect(() => {
    if (!userId) return
    void reload()
    return () => setItems(null) // forget it when the user logs out
  }, [userId, reload])

  return (
    <WishlistContext.Provider value={{ items, failed, reload }}>
      {children}
    </WishlistContext.Provider>
  )
}
