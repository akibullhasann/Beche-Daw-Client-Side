import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Loads only the logged-in user's latest notifications from Express/MongoDB.
export async function GET() {
  try {
    return await forwardToExpress("/orders/notifications")
  } catch (error) {
    console.error("Could not reach notifications API", error)
    return Response.json(
      { error: "Could not load your notifications. Please try again." },
      { status: 502 }
    )
  }
}
