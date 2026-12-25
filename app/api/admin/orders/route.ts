import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Loads every order from Express; the API checks that the user is an admin.
export async function GET() {
  try {
    return await forwardToExpress("/admin/orders")
  } catch (error) {
    console.error("Could not reach admin orders API", error)
    return Response.json(
      { error: "Could not load orders. Please try again." },
      { status: 502 }
    )
  }
}
