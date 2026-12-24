export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded"

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded"

export type ApiOrder = {
  _id: string
  listingTitle?: string
  sellerName?: string
  sellerLocation?: string
  amount: number
  orderStatus?: string
  paymentStatus?: string
  createdAt?: string
}

export type OrderView = {
  id: string
  orderNumber: string
  listingTitle: string
  sellerName: string
  sellerLocation: string
  amount: number
  orderStatus: OrderStatus
  paymentStatus: PaymentStatus
  placedAt: string
  placedOrder: number
}

export const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
]

export const PAYMENT_STATUSES: PaymentStatus[] = [
  "pending",
  "paid",
  "failed",
  "refunded",
]

export function formatPrice(value: number) {
  return `£${value.toLocaleString("en-GB", { maximumFractionDigits: 2 })}`
}

export function formatOrderDate(value?: string) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

// Maps an order document from Express/MongoDB into the shape used by order pages.
export function toOrderView(item: ApiOrder): OrderView {
  const id = String(item._id)
  return {
    id,
    orderNumber: `#${id.slice(-6).toUpperCase()}`,
    listingTitle: item.listingTitle || "Listing",
    sellerName: item.sellerName || "Seller",
    sellerLocation: item.sellerLocation || "Location not provided",
    amount: Number(item.amount) || 0,
    orderStatus: ORDER_STATUSES.includes(item.orderStatus as OrderStatus)
      ? (item.orderStatus as OrderStatus)
      : "pending",
    paymentStatus: PAYMENT_STATUSES.includes(item.paymentStatus as PaymentStatus)
      ? (item.paymentStatus as PaymentStatus)
      : "pending",
    placedAt: formatOrderDate(item.createdAt),
    placedOrder: Date.parse(item.createdAt ?? "") || 0,
  }
}
