import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Forwards Buy Now to Express, which sends back the Stripe payment page link.
export async function POST(request: Request) {
  try {
    return await forwardToExpress("/payments/checkout", {
      method: "POST",
      body: await request.text(),
    })
  } catch (error) {
    console.error("Could not reach payments API", error)
    return Response.json(
      { error: "Could not start the payment. Please try again." },
      { status: 502 }
    )
  }
}
