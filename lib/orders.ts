export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded"

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded"

export type RefundStatus = "requested" | "declined"

export type ApiOrder = {
  _id: string
  listingTitle?: string
  sellerName?: string
  sellerLocation?: string
  amount: number
  orderStatus?: string
  paymentStatus?: string
  createdAt?: string
  deliveredAt?: string
  reviewed?: boolean
  refundStatus?: RefundStatus
}

// The order details page gets some more fields.
export type ApiOrderDetails = ApiOrder & {
  shippedAt?: string
  updatedAt?: string
  shippingAddress?: Record<
    "fullName" | "line1" | "line2" | "city" | "postalCode" | "country",
    string
  >
  listing: { images?: string[]; description: string; condition: string } | null
  seller: { profileImage?: string; businessName?: string } | null
  payment: { transactionId: string; method: string } | null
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
  deliveredAt: string | null
  placedOrder: number
  reviewed: boolean
  refundStatus?: RefundStatus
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

// Buyer or seller marks a shipped order as delivered.
export async function confirmDelivery(orderId: string): Promise<ApiOrder> {
  const response = await fetch(
    `/api/orders/${encodeURIComponent(orderId)}/deliver`,
    { method: "PATCH" }
  )
  const payload: { data?: { order?: ApiOrder }; error?: string } =
    await response.json()
  if (!response.ok || !payload.data?.order) {
    throw new Error(
      payload.error ?? "Could not confirm delivery. Please try again."
    )
  }
  return payload.data.order
}

// Buyer asks for a refund. An admin decides.
export async function requestRefund(orderId: string, reason: string) {
  const response = await fetch(
    `/api/orders/${encodeURIComponent(orderId)}/refund`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    }
  )
  const payload: { error?: string } = await response.json()
  if (!response.ok) {
    throw new Error(payload.error ?? "Could not send your refund request.")
  }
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
    deliveredAt: item.deliveredAt ? formatOrderDate(item.deliveredAt) : null,
    placedOrder: Date.parse(item.createdAt ?? "") || 0,
    reviewed: item.reviewed ?? false,
    refundStatus: item.refundStatus,
  }
}
