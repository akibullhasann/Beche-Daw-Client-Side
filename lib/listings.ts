import { loadPublic } from "@/lib/load-public"

export type Listing = {
  _id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string
  condition: string
  location: string
  isFeatured: boolean
}

// The API only sends approved listings here. Returns null if the API is not reachable.
export function loadListings() {
  return loadPublic<Listing[]>("/listings")
}
