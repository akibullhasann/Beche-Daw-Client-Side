import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Removes a bad review; the API checks that the user is an admin.
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    return await forwardToExpress(`/admin/reviews/${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
  } catch (error) {
    console.error("Could not reach admin reviews API", error)
    return Response.json(
      { error: "Could not remove the review. Please try again." },
      { status: 502 }
    )
  }
}
