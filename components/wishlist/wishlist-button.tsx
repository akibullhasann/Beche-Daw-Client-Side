"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Heart } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { useWishlist } from "@/components/wishlist/wishlist-provider"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

// Heart button that saves or removes one listing. withText also shows the words.
export function WishlistButton({
  listingId,
  withText = false,
  className,
}: {
  listingId: string
  withText?: boolean
  className?: string
}) {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const { items, reload } = useWishlist()
  // While saving, this is what the heart shows. null means nothing is being saved.
  const [pending, setPending] = React.useState<boolean | null>(null)

  const inList = items?.some((item) => item.listingId === listingId) ?? false
  const saved = pending ?? inList
  const text = saved ? "Remove from wishlist" : "Add to wishlist"

  async function handleClick() {
    if (!session) {
      router.push("/login")
      return
    }

    setPending(!saved) // change the heart now, the server is slower
    try {
      const response = await fetch(`/api/wishlist/${listingId}`, {
        method: saved ? "DELETE" : "POST",
      })
      if (!response.ok) throw new Error()
      await reload()
      toast.success(saved ? "Removed from wishlist." : "Added to wishlist.")
    } catch {
      toast.error("Could not save. Try again.")
    }
    setPending(null) // back to the real list, also when saving failed
  }

  return (
    <div className={className}>
      <Button
        variant="outline"
        size={withText ? "default" : "icon-lg"}
        className={cn(
          "disabled:opacity-100",
          withText ? "w-full" : "rounded-full shadow-sm"
        )}
        aria-label={text}
        disabled={pending !== null}
        onClick={handleClick}
      >
        <Heart
          className={cn("size-4", saved && "fill-destructive text-destructive")}
          aria-hidden="true"
        />
        {withText && text}
      </Button>
    </div>
  )
}
