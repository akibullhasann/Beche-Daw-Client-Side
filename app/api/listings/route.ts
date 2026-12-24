import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Loads only the logged-in seller's listings from Express/MongoDB.
export async function GET() {
  try {
    return await forwardToExpress("/listings/mine")
  } catch (error) {
    console.error("Could not reach listings API", error)
    return Response.json(
      { error: "Could not load your listings. Please try again." },
      { status: 502 }
    )
  }
}

// Forwards the browser request to Express with a verified BetterAuth JWT.
// Express checks the JWT and saves the listing to MongoDB.
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 })
  }

  try {
    return await forwardToExpress("/listings", {
      method: "POST",
      body: JSON.stringify(body),
    })
  } catch (error) {
    console.error("Could not reach listings API", error)
    return Response.json(
      { error: "Could not save listing. Please try again." },
      { status: 502 }
    )
  }
}
