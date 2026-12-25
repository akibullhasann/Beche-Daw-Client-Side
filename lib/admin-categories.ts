export type AdminCategory = {
  _id: string
  name: string
  description?: string
  image?: string
  isActive: boolean
  listingCount: number
}

// Calls /api/admin/categories and throws the server's message when it fails.
export async function requestCategories<T>(
  path = "",
  method = "GET",
  body?: object
): Promise<T> {
  const response = await fetch(`/api/admin/categories${path}`, {
    method,
    ...(body && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  })
  const payload: { data?: T; error?: string } = await response.json()
  if (!response.ok || !payload.data) {
    throw new Error(payload.error ?? "Something went wrong. Please try again.")
  }
  return payload.data
}
