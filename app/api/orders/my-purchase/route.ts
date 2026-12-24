import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Loads only the logged-in buyer's (including sellers as buyers) orders from Express/MongoDB.
export async function GET() {
  try {
    return await forwardToExpress("/orders/my-purchase")
  } catch (error) {
    console.error("Could not reach purchases API", error)
    return Response.json(
      { error: "Could not load your purchases. Please try again." },
      { status: 502 }
    )
  }
}
