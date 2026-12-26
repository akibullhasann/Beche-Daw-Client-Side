import { NextResponse } from "next/server"

import { forwardToExpress } from "@/lib/forward-to-express"

// The Checkout form sends the listing ids here. Express saves the orders and
// creates the Stripe page, then we send the buyer to it.
export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const response = await forwardToExpress("/payments/checkout", {
      method: "POST",
      body: JSON.stringify({
        listingIds: formData.getAll("listingId"),
        // Names this checkout in Stripe, to measure how many buyers finish paying
        integrationIdentifier: "bechedaw_web",
      }),
    })
    if (response.status === 401) {
      return NextResponse.redirect(new URL("/login", request.url), 303)
    }
    if (!response.ok && formData.has("fromCart")) {
      return NextResponse.redirect(new URL("/cart?failed=1", request.url), 303)
    }
    if (!response.ok) return response

    const { data } = await response.json()
    return NextResponse.redirect(data.url, 303)
  } catch (error) {
    console.error("Could not reach payments API", error)
    return NextResponse.json(
      { error: "Could not start the payment. Please try again." },
      { status: 502 }
    )
  }
}
