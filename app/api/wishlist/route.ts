import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Loads only the logged-in user's wishlist from Express/MongoDB.
export async function GET() {
  try {
    return await forwardToExpress("/wishlist")
  } catch (error) {
    console.error("Could not reach wishlist API", error)
    return Response.json(
      { error: "Could not load your wishlist. Please try again." },
      { status: 502 }
    )
  }
}
