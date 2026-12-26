import "@/lib/env"

// The full answer from Express. Returns null if the API is not reachable.
export async function fetchPublic<T>(path: string): Promise<T | null> {
  try {
    const serverUrl = process.env.SERVER_HOST_URL ?? "http://localhost:5000"
    const response = await fetch(
      `${serverUrl.trim().replace(/\/+$/, "")}/api/v1${path}`,
      { cache: "no-store" }
    )
    return await response.json()
  } catch (error) {
    console.error(`Could not load ${path}`, error)
    return null
  }
}

// Loads public data from Express. Returns null if it could not be loaded.
export async function loadPublic<T>(path: string): Promise<T | null> {
  const payload = await fetchPublic<{ data?: T }>(path)
  return payload?.data ?? null
}
