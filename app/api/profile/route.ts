import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Loads the logged-in user's own profile from Express/MongoDB.
export async function GET() {
  try {
    return await forwardToExpress("/users/me")
  } catch (error) {
    console.error("Could not reach profile API", error)
    return Response.json(
      { error: "Could not load your profile. Please try again." },
      { status: 502 }
    )
  }
}

// Saves allowlisted profile fields (name, phone) to Express/MongoDB.
export async function PATCH(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 })
  }

  try {
    return await forwardToExpress("/users/me", {
      method: "PATCH",
      body: JSON.stringify(body),
    })
  } catch (error) {
    console.error("Could not reach profile API", error)
    return Response.json(
      { error: "Could not save your profile. Please try again." },
      { status: 502 }
    )
  }
}
