import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

type Context = { params: Promise<{ id: string }> }

// Saves the edit form. The API checks that the seller owns the listing.
export async function PATCH(request: Request, context: Context) {
  const { id } = await context.params
  try {
    return await forwardToExpress(`/listings/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: await request.text(),
    })
  } catch (error) {
    console.error("Could not reach listings API", error)
    return Response.json(
      { error: "Could not save the listing. Please try again." },
      { status: 502 }
    )
  }
}

// Deletes the seller's own listing.
export async function DELETE(_request: Request, context: Context) {
  const { id } = await context.params
  try {
    return await forwardToExpress(`/listings/${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
  } catch (error) {
    console.error("Could not reach listings API", error)
    return Response.json(
      { error: "Could not delete the listing. Please try again." },
      { status: 502 }
    )
  }
}
