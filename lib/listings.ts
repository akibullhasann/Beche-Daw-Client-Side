import { fetchPublic, loadPublic } from "@/lib/load-public"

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

export type ListingDetails = Listing & {
  sellerId: string
  views: number
  createdAt: string
  categoryName?: string
  seller: {
    name: string
    profileImage?: string | null
    sellerStatus?: string | null
  } | null
}

// The API only sends approved listings here. Returns null if the API is not reachable.
export function loadListings() {
  return loadPublic<Listing[]>("/listings")
}

// Search, filters, sorting and pages are done by the API in MongoDB.
export function searchListings(filters: Record<string, string>) {
  return fetchPublic<{
    data?: Listing[]
    meta?: { page: number; total: number; totalPages: number }
    error?: string
  }>(`/listings?${new URLSearchParams(filters)}`)
}

// One approved listing with its public seller info, for the details page.
export function loadListing(id: string) {
  return loadPublic<ListingDetails>(`/listings/${encodeURIComponent(id)}`)
}
