import { headers } from "next/headers"

import "@/lib/env"
import { auth } from "@/lib/auth"

export const runtime = "nodejs"

// Forwards the browser request to Express with a verified BetterAuth JWT.
// Express checks the JWT and saves the listing to MongoDB.
export async function POST(request: Request) {
  const authHeaders = await headers()
  const session = await auth.api.getSession({ headers: authHeaders })
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 })
  }

  try {
    const { token } = await auth.api.getToken({ headers: authHeaders })
    const serverUrl = (process.env.SERVER_HOST_URL ?? "http://localhost:5000")
      .trim()
      .replace(/\/+$/, "")

    const response = await fetch(`${serverUrl}/api/v1/listings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    })

    const payload = await response.json()
    return Response.json(payload, { status: response.status })
  } catch (error) {
    console.error("Could not reach listings API", error)
    return Response.json(
      { error: "Could not save listing. Please try again." },
      { status: 502 }
    )
  }
}
