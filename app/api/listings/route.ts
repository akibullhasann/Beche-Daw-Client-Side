import { headers } from "next/headers"

import "@/lib/env"
import { auth } from "@/lib/auth"

export const runtime = "nodejs"

async function forwardToExpress(path: string, init?: RequestInit) {
  const authHeaders = await headers()
  const session = await auth.api.getSession({ headers: authHeaders })
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { token } = await auth.api.getToken({ headers: authHeaders })
  const serverUrl = (process.env.SERVER_HOST_URL ?? "http://localhost:5000")
    .trim()
    .replace(/\/+$/, "")

  const response = await fetch(`${serverUrl}/api/v1${path}`, {
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...init?.headers,
    },
  })

  const payload = await response.json()
  return Response.json(payload, { status: response.status })
}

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
