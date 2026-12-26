import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Loads every payment from Express; the API checks that the user is an admin.
export async function GET() {
  try {
    return await forwardToExpress("/payments")
  } catch (error) {
    console.error("Could not reach payments API", error)
    return Response.json(
      { error: "Could not load transactions. Please try again." },
      { status: 502 }
    )
  }
}
