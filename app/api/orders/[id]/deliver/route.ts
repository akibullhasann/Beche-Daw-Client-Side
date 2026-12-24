import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Forwards "Mark delivered" to Express; the API verifies the buyer owns the shipped order.
export async function PATCH(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  try {
    return await forwardToExpress(`/orders/${encodeURIComponent(id)}/deliver`, {
      method: "PATCH",
    })
  } catch (error) {
    console.error("Could not reach orders API", error)
    return Response.json(
      { error: "Could not confirm delivery. Please try again." },
      { status: 502 }
    )
  }
}
