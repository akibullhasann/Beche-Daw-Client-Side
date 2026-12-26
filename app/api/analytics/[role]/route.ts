import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Loads the overview for "buyer", "seller" or "admin". The API checks the real role.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ role: string }> }
) {
  const { role } = await params
  if (!["buyer", "seller", "admin"].includes(role)) {
    return Response.json({ error: "Not found" }, { status: 404 })
  }

  try {
    return await forwardToExpress(`/${role}/analytics/overview`)
  } catch (error) {
    console.error("Could not reach analytics API", error)
    return Response.json(
      { error: "Could not load your overview. Please try again." },
      { status: 502 }
    )
  }
}
