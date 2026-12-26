import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Forwards "Request refund" to Express; the API verifies the buyer owns the paid order.
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    return await forwardToExpress(`/orders/${encodeURIComponent(id)}/refund`, {
      method: "PATCH",
      body: await request.text(),
    })
  } catch (error) {
    console.error("Could not reach orders API", error)
    return Response.json(
      { error: "Could not send your refund request. Please try again." },
      { status: 502 }
    )
  }
}
