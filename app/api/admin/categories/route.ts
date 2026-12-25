import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Loads every category; the API checks that the user is an admin.
export async function GET() {
  try {
    return await forwardToExpress("/admin/categories")
  } catch (error) {
    console.error("Could not reach admin categories API", error)
    return Response.json(
      { error: "Could not load categories. Please try again." },
      { status: 502 }
    )
  }
}

// Creates a category.
export async function POST(request: Request) {
  try {
    return await forwardToExpress("/admin/categories", {
      method: "POST",
      body: await request.text(),
    })
  } catch (error) {
    console.error("Could not reach admin categories API", error)
    return Response.json(
      { error: "Could not save the category. Please try again." },
      { status: 502 }
    )
  }
}
