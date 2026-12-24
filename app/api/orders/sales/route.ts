import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Loads only the logged-in seller's received orders from Express/MongoDB.
export async function GET() {
  try {
    return await forwardToExpress("/orders/sales")
  } catch (error) {
    console.error("Could not reach sales API", error)
    return Response.json(
      { error: "Could not load your sales. Please try again." },
      { status: 502 }
    )
  }
}
