import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Forwards "Mark shipped" to Express; the API verifies the approved seller owns the order.
export async function PATCH(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  try {
    return await forwardToExpress(`/orders/${encodeURIComponent(id)}/ship`, {
      method: "PATCH",
    })
  } catch (error) {
    console.error("Could not reach orders API", error)
    return Response.json(
      { error: "Could not update the order. Please try again." },
      { status: 502 }
    )
  }
}
