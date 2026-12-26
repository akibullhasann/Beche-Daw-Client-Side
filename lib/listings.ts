import "@/lib/env"

export type Listing = {
  _id: string
  title: string
  images: string[]
  price: number
  condition: string
  location: string
}

// The API only sends approved listings here. Returns null if the API is not reachable.
export async function loadListings(): Promise<Listing[] | null> {
  try {
    const serverUrl = process.env.SERVER_HOST_URL ?? "http://localhost:5000"
    const response = await fetch(
      `${serverUrl.trim().replace(/\/+$/, "")}/api/v1/listings`,
      { cache: "no-store" }
    )
    const payload = await response.json()
    return payload.data ?? null
  } catch (error) {
    console.error("Could not load listings", error)
    return null
  }
}
