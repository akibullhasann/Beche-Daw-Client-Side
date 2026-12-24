// Temporary until a real `categories` collection exists in MongoDB.
// MongoDB stores categoryId as an ObjectId (24 hex characters).
export const CATEGORY_IDS: Record<string, string> = {
  Furniture: "665000000000000000000001",
  Electronics: "665000000000000000000002",
  "Mobile Phones": "665000000000000000000003",
  "Home Appliances": "665000000000000000000004",
  Books: "665000000000000000000005",
  Fashion: "665000000000000000000006",
  "Sports & Outdoors": "665000000000000000000007",
  Vehicles: "665000000000000000000008",
  Other: "665000000000000000000009",
}

export function categoryLabel(categoryId?: string | null): string {
  if (!categoryId) return "General"
  return (
    Object.entries(CATEGORY_IDS).find(([, id]) => id === categoryId)?.[0] ??
    "General"
  )
}
