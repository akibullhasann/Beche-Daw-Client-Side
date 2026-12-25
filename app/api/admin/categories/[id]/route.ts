import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

type Context = { params: Promise<{ id: string }> }

// Updates a category (edit form, Activate and Deactivate).
export async function PATCH(request: Request, context: Context) {
  const { id } = await context.params
  try {
    return await forwardToExpress(
      `/admin/categories/${encodeURIComponent(id)}`,
      { method: "PATCH", body: await request.text() }
    )
  } catch (error) {
    console.error("Could not reach admin categories API", error)
    return Response.json(
      { error: "Could not save the category. Please try again." },
      { status: 502 }
    )
  }
}

// Deletes a category; the API refuses when listings use it.
export async function DELETE(_request: Request, context: Context) {
  const { id } = await context.params
  try {
    return await forwardToExpress(
      `/admin/categories/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    )
  } catch (error) {
    console.error("Could not reach admin categories API", error)
    return Response.json(
      { error: "Could not delete the category. Please try again." },
      { status: 502 }
    )
  }
}
