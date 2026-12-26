"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ShoppingBag } from "lucide-react"

import { Button } from "@/components/ui/button"

// Starts a payment for one listing and opens the Stripe payment page.
export function BuyNowButton({ listingId }: { listingId: string }) {
  const router = useRouter()
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState("")

  async function handleBuy() {
    setLoading(true)
    setError("")
    try {
      const response = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId }),
      })
      if (response.status === 401) {
        router.push("/login")
        return
      }

      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error)
      window.location.assign(payload.data.url)
    } catch (error) {
      setError(
        (error instanceof Error && error.message) ||
          "Could not start the payment."
      )
      setLoading(false)
    }
  }

  return (
    <div>
      <Button className="w-full" onClick={handleBuy} disabled={loading}>
        <ShoppingBag className="size-4" aria-hidden="true" />
        {loading ? "Opening payment..." : "Pay with card"}
      </Button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
