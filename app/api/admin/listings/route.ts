import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Loads every listing from Express; the API checks that the user is an admin.
export async function GET() {
  try {
    return await forwardToExpress("/admin/listings")
  } catch (error) {
    console.error("Could not reach admin listings API", error)
    return Response.json(
      { error: "Could not load listings. Please try again." },
      { status: 502 }
    )
  }
}
