import "@/lib/env"

// Loads public data from Express. Returns null if the API is not reachable.
export async function loadPublic<T>(path: string): Promise<T | null> {
  try {
    const serverUrl = process.env.SERVER_HOST_URL ?? "http://localhost:5000"
    const response = await fetch(
      `${serverUrl.trim().replace(/\/+$/, "")}/api/v1${path}`,
      { cache: "no-store" }
    )
    const payload = await response.json()
    return payload.data ?? null
  } catch (error) {
    console.error(`Could not load ${path}`, error)
    return null
  }
}
