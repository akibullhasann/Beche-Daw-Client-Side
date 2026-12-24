import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Loads only the reviews the logged-in user wrote.
export async function GET() {
  try {
    return await forwardToExpress("/reviews/my")
  } catch (error) {
    console.error("Could not reach reviews API", error)
    return Response.json(
      { error: "Could not load your reviews. Please try again." },
      { status: 502 }
    )
  }
}

// Forwards a new review to Express; the API verifies the buyer owns the delivered order.
export async function POST(request: Request) {
  try {
    return await forwardToExpress("/reviews", {
      method: "POST",
      body: await request.text(),
    })
  } catch (error) {
    console.error("Could not reach reviews API", error)
    return Response.json(
      { error: "Could not save your review. Please try again." },
      { status: 502 }
    )
  }
}
