import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Forwards both admin actions to Express: /status (approve/reject) and /feature.
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; action: string }> }
) {
  const { id, action } = await context.params
  if (action !== "status" && action !== "feature") {
    return Response.json({ error: "Not found." }, { status: 404 })
  }

  try {
    return await forwardToExpress(
      `/admin/listings/${encodeURIComponent(id)}/${action}`,
      { method: "PATCH", body: await request.text() }
    )
  } catch (error) {
    console.error("Could not reach admin listings API", error)
    return Response.json(
      { error: "Could not update the listing. Please try again." },
      { status: 502 }
    )
  }
}
