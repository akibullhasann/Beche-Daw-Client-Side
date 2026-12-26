import {
  CheckCircle2,
  CircleAlert,
  Clock3,
  PackageCheck,
  Truck,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { OrderStatus, PaymentStatus, RefundStatus } from "@/lib/orders"

export const ORDER_STATUS_FILTERS: {
  value: "all" | OrderStatus
  label: string
}[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
]

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
}

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "border-[#D89A1E]/35 bg-[#FDF5E3] text-[#9A6B08]",
  confirmed: "border-[#2F7DBA]/30 bg-[#EEF5FB] text-[#215C8C]",
  shipped: "border-[#1F7A5A]/30 bg-[#E7F3EE] text-[#18634A]",
  delivered: "border-[#1E8E5A]/35 bg-[#E7F3EE] text-[#18634A]",
  cancelled: "border-border bg-muted text-muted-foreground",
  refunded: "border-[#D9534F]/30 bg-[#FCECEB] text-[#B43B37]",
}

const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  paid: "text-[#18634A]",
  pending: "text-[#9A6B08]",
  failed: "text-[#B43B37]",
  refunded: "text-[#B43B37]",
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 border px-2 py-0.5 text-xs font-medium",
        ORDER_STATUS_STYLES[status]
      )}
    >
      {status === "pending" && <Clock3 className="size-3" aria-hidden="true" />}
      {status === "confirmed" && (
        <CheckCircle2 className="size-3" aria-hidden="true" />
      )}
      {status === "shipped" && <Truck className="size-3" aria-hidden="true" />}
      {status === "delivered" && (
        <PackageCheck className="size-3" aria-hidden="true" />
      )}
      {(status === "cancelled" || status === "refunded") && (
        <CircleAlert className="size-3" aria-hidden="true" />
      )}
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  )
}

// Small text under the status. Shows nothing when nobody asked for a refund.
export function RefundLabel({ status }: { status?: RefundStatus }) {
  if (!status) return null
  return (
    <p className="mt-1 text-xs font-medium text-[#B43B37]">Refund {status}</p>
  )
}

export function PaymentStatusLabel({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium capitalize",
        PAYMENT_STATUS_STYLES[status]
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  )
}
