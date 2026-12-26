import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Loads every review from Express; the API checks that the user is an admin.
export async function GET() {
  try {
    return await forwardToExpress("/admin/reviews")
  } catch (error) {
    console.error("Could not reach admin reviews API", error)
    return Response.json(
      { error: "Could not load reviews. Please try again." },
      { status: 502 }
    )
  }
}
