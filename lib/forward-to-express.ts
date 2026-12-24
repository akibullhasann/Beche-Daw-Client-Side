import { headers } from "next/headers"

import "@/lib/env"
import { auth } from "@/lib/auth"

// Forwards an authenticated browser request to Express with a verified BetterAuth JWT.
// Shared secrets stay server-side (api/.env); no browser CORS setup needed.
export async function forwardToExpress(path: string, init?: RequestInit) {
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
