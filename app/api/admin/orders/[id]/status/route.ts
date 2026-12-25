import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Changes an order's status. The API checks the admin role and the new status.
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    return await forwardToExpress(
      `/admin/orders/${encodeURIComponent(id)}/status`,
      { method: "PATCH", body: await request.text() }
    )
  } catch (error) {
    console.error("Could not reach admin orders API", error)
    return Response.json(
      { error: "Could not update the order. Please try again." },
      { status: 502 }
    )
  }
}
