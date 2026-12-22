export type UserRole = "user" | "seller" | "admin"
export type SellerStatus = "none" | "pending" | "approved" | "rejected"

export type SessionUser = {
  name: string
  email: string
  image?: string | null
  role: UserRole
  sellerStatus?: SellerStatus
}

export type AppSession = {
  user: SessionUser
} | null

/**
 * Temporary mock session until BetterAuth is wired on the client.
 * Change this value to preview guest / buyer / seller / admin states.
 */
export const mockSession: AppSession = null

// Example states:
// export const mockSession: AppSession = {
//   user: { name: "Amina Rahman", email: "amina@example.com", role: "user", sellerStatus: "none" },
// }
// export const mockSession: AppSession = {
//   user: { name: "Rafiq Hasan", email: "rafiq@example.com", role: "seller", sellerStatus: "pending" },
// }
// export const mockSession: AppSession = {
//   user: { name: "Rafiq Hasan", email: "rafiq@example.com", role: "seller", sellerStatus: "approved" },
// }
// export const mockSession: AppSession = {
//   user: { name: "Nadia Admin", email: "admin@bechedaw.com", role: "admin" },
// }
