import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

type Context = { params: Promise<{ listingId: string }> }

// Sends the same request (POST or DELETE) to Express.
async function changeWishlist(request: Request, context: Context) {
  const { listingId } = await context.params
  try {
    return await forwardToExpress(
      `/wishlist/${encodeURIComponent(listingId)}`,
      { method: request.method }
    )
  } catch (error) {
    console.error("Could not reach wishlist API", error)
    return Response.json(
      { error: "Could not update your wishlist. Please try again." },
      { status: 502 }
    )
  }
}

export { changeWishlist as POST, changeWishlist as DELETE }
