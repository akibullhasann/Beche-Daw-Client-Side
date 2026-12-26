"use client"

import * as React from "react"
import { RefreshCw, Search } from "lucide-react"
import { toast } from "sonner"

import { AdminOnly } from "@/components/admin-only"
import { DashboardPageHeader } from "@/components/dashboard-page-header"
import {
  OrderStatusBadge,
  ORDER_STATUS_FILTERS,
  PaymentStatusLabel,
  RefundLabel,
} from "@/components/orders/order-status"
import { Pagination } from "@/components/pagination"
import { StatusNotice, type NoticeTone } from "@/components/status-notice"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { usePagination } from "@/hooks/use-pagination"
import {
  formatOrderDate,
  formatPrice,
  PAYMENT_STATUSES,
  toOrderView,
  type ApiOrder,
  type OrderStatus,
  type OrderView,
  type PaymentStatus,
} from "@/lib/orders"
import { cn } from "@/lib/utils"

type ApiAdminOrder = ApiOrder & {
  buyerName?: string
  buyerLocation?: string
  shippedAt?: string
  refundReason?: string
}

type AdminOrder = OrderView & {
  buyerName: string
  buyerLocation: string
  shippedAt: string
  refundReason: string
}

// Reuses the shared order mapping and adds the buyer, which only admins see here.
function toAdminOrder(item: ApiAdminOrder): AdminOrder {
  return {
    ...toOrderView(item),
    buyerName: item.buyerName || "Buyer",
    buyerLocation: item.buyerLocation || "Location not provided",
    shippedAt: formatOrderDate(item.shippedAt),
    refundReason: item.refundReason || "—",
  }
}

type PaymentFilter = "all" | "refund_requested" | PaymentStatus

const FIELD_CLASS =
  "h-9 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none focus:border-ring focus:ring-3 focus:ring-ring/15"

export default function AdminOrdersPage() {
  return (
    <AdminOnly message="Only admins can manage orders.">
      <AdminOrdersView />
    </AdminOnly>
  )
}

function AdminOrdersView() {
  const [orders, setOrders] = React.useState<AdminOrder[]>([])
  const [loading, setLoading] = React.useState(true)
  const [notice, setNotice] = React.useState<{
    tone: NoticeTone
    text: string
  } | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState<"all" | OrderStatus>("all")
  const [payment, setPayment] = React.useState<PaymentFilter>("all")
  const [from, setFrom] = React.useState("")
  const [to, setTo] = React.useState("")
  const paginate = usePagination(`${search}|${status}|${payment}|${from}|${to}`)
  const [selectedId, setSelectedId] = React.useState<string | null>(null)
  const [confirming, setConfirming] = React.useState(false)
  const [saving, setSaving] = React.useState(false)

  // Runs when the page opens, and again when Refresh changes reloadKey.
  React.useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const response = await fetch("/api/admin/orders")
        const payload: { data?: ApiAdminOrder[]; error?: string } =
          await response.json()
        if (!response.ok || !payload.data) {
          throw new Error(payload.error ?? "Could not load orders.")
        }
        if (!cancelled) setOrders(payload.data.map(toAdminOrder))
      } catch (error) {
        if (!cancelled) {
          setNotice({
            tone: "error",
            text:
              error instanceof Error ? error.message : "Could not load orders.",
          })
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  function handleRefresh() {
    setNotice(null)
    setLoading(true)
    setReloadKey((key) => key + 1)
  }

  // Opens or closes the details panel, always starting without the refund question.
  function selectOrder(id: string | null) {
    setSelectedId(id)
    setConfirming(false)
  }

  // "refunded" sends the money back through Stripe. "refund_declined" says no to the buyer.
  async function updateOrder(
    order: AdminOrder,
    status: "refunded" | "refund_declined"
  ) {
    setSaving(true)
    setNotice(null)
    try {
      const response = await fetch(`/api/admin/orders/${order.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      const payload: { data?: ApiAdminOrder; error?: string } =
        await response.json()
      if (!response.ok || !payload.data) {
        throw new Error(payload.error ?? "Could not update the order.")
      }
      const updated = toAdminOrder(payload.data)
      setOrders((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      )
      toast.success(
        status === "refunded"
          ? `${order.orderNumber}: refunded through Stripe.`
          : `${order.orderNumber}: refund request declined.`
      )
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update the order."
      )
    } finally {
      setSaving(false)
      selectOrder(null)
    }
  }

  // Dates are compared in the admin's own time zone, including the whole "to" day.
  const query = search.trim().toLowerCase()
  const fromTime = from ? new Date(`${from}T00:00:00`).getTime() : -Infinity
  const toTime = to ? new Date(`${to}T23:59:59.999`).getTime() : Infinity

  // Everything except the status filter, so the status buttons can show counts.
  const matching = orders.filter(
    (order) =>
      (payment === "all" ||
        order.paymentStatus === payment ||
        (payment === "refund_requested" &&
          order.refundStatus === "requested")) &&
      order.placedOrder >= fromTime &&
      order.placedOrder <= toTime &&
      [
        order.orderNumber,
        order.id,
        order.buyerName,
        order.sellerName,
        order.listingTitle,
      ].some((text) => text.toLowerCase().includes(query))
  )
  const visible = matching.filter(
    (order) => status === "all" || order.orderStatus === status
  )
  const selected = orders.find((order) => order.id === selectedId)
  const requestCount = orders.filter(
    (order) => order.refundStatus === "requested"
  ).length
  const { pageItems, paging } = paginate(visible)

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <DashboardPageHeader
        title="Manage Orders"
        description="View every order and handle refund requests."
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw
              className={cn("size-4", loading && "animate-spin")}
              aria-hidden="true"
            />
            Refresh
          </Button>
        }
      />

      {notice && (
        <StatusNotice
          tone={notice.tone}
          role={notice.tone === "error" ? "alert" : "status"}
          className="mt-4"
        >
          {notice.text}
        </StatusNotice>
      )}

      {requestCount > 0 && (
        <StatusNotice tone="warning" className="mt-4">
          Orders waiting for a refund decision: {requestCount}.{" "}
          <button
            type="button"
            className="font-medium underline"
            onClick={() => setPayment("refund_requested")}
          >
            Show them
          </button>
        </StatusNotice>
      )}

      <Card className="mt-6">
        <CardHeader className="gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order ID, buyer, seller"
                aria-label="Search orders"
                className="pl-9"
              />
            </div>
            <select
              aria-label="Filter by payment status"
              value={payment}
              onChange={(e) => setPayment(e.target.value as PaymentFilter)}
              className={cn(FIELD_CLASS, "capitalize")}
            >
              <option value="all">All payments</option>
              <option value="refund_requested">Refund requested</option>
              {PAYMENT_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              From
              <input
                type="date"
                value={from}
                max={to || undefined}
                onChange={(e) => setFrom(e.target.value)}
                className={FIELD_CLASS}
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              To
              <input
                type="date"
                value={to}
                min={from || undefined}
                onChange={(e) => setTo(e.target.value)}
                className={FIELD_CLASS}
              />
            </label>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter by order status"
          >
            {ORDER_STATUS_FILTERS.map((item) => {
              const active = status === item.value
              const count =
                item.value === "all"
                  ? matching.length
                  : matching.filter((o) => o.orderStatus === item.value).length
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatus(item.value)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors",
                    active
                      ? "border-primary bg-brand-soft text-primary"
                      : "border-border bg-background text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                  )}
                >
                  {item.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[11px]",
                      active ? "bg-primary/10" : "bg-muted"
                    )}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-14 w-full" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {orders.length === 0
                ? "No orders to show."
                : "No orders match this view."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                    <th className="py-3 pr-4">Order</th>
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3">Buyer</th>
                    <th className="px-4 py-3">Seller</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="py-3 pl-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-border last:border-0"
                    >
                      <td className="py-3 pr-4">
                        <p className="font-medium">{order.orderNumber}</p>
                        <p className="text-xs text-muted-foreground">
                          {order.placedAt}
                        </p>
                      </td>
                      <td className="max-w-56 px-4 py-3 break-words">
                        {order.listingTitle}
                      </td>
                      <td className="px-4 py-3">{order.buyerName}</td>
                      <td className="px-4 py-3">{order.sellerName}</td>
                      <td className="px-4 py-3 font-semibold text-[#D96A32]">
                        {formatPrice(order.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <PaymentStatusLabel status={order.paymentStatus} />
                      </td>
                      <td className="px-4 py-3">
                        <OrderStatusBadge status={order.orderStatus} />
                        <RefundLabel status={order.refundStatus} />
                      </td>
                      <td className="py-3 pl-4 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => selectOrder(order.id)}
                        >
                          Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination {...paging} />
        </CardContent>
      </Card>

      <Sheet
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) selectOrder(null)
        }}
      >
        <SheetContent className="overflow-y-auto">
          {selected && (
            <>
              <SheetHeader>
                <SheetTitle>Order {selected.orderNumber}</SheetTitle>
                <SheetDescription className="break-all">
                  Full ID: {selected.id}
                </SheetDescription>
              </SheetHeader>
              <dl className="space-y-4 px-4 pb-4">
                {[
                  { label: "Item", value: selected.listingTitle },
                  { label: "Amount", value: formatPrice(selected.amount) },
                  {
                    label: "Buyer",
                    value: `${selected.buyerName} · ${selected.buyerLocation}`,
                  },
                  {
                    label: "Seller",
                    value: `${selected.sellerName} · ${selected.sellerLocation}`,
                  },
                  {
                    label: "Payment",
                    value: (
                      <PaymentStatusLabel status={selected.paymentStatus} />
                    ),
                  },
                  {
                    label: "Status",
                    value: (
                      <>
                        <OrderStatusBadge status={selected.orderStatus} />
                        <RefundLabel status={selected.refundStatus} />
                      </>
                    ),
                  },
                  { label: "Refund reason", value: selected.refundReason },
                  { label: "Placed", value: selected.placedAt },
                  { label: "Shipped", value: selected.shippedAt },
                  { label: "Delivered", value: selected.deliveredAt ?? "—" },
                ].map((row) => (
                  <div key={row.label}>
                    <dt className="text-xs text-muted-foreground">
                      {row.label}
                    </dt>
                    <dd className="mt-0.5 font-medium break-words">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
              {selected.paymentStatus === "paid" && (
                <SheetFooter>
                  {confirming ? (
                    <>
                      <p>
                        Send {formatPrice(selected.amount)} back to the buyer
                        through Stripe? You cannot undo this.
                      </p>
                      <Button
                        variant="destructive"
                        disabled={saving}
                        onClick={() => void updateOrder(selected, "refunded")}
                      >
                        {saving ? "Refunding…" : "Yes, refund"}
                      </Button>
                      <Button
                        variant="ghost"
                        disabled={saving}
                        onClick={() => setConfirming(false)}
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        disabled={saving}
                        onClick={() => setConfirming(true)}
                      >
                        Refund
                      </Button>
                      {selected.refundStatus === "requested" && (
                        <Button
                          variant="ghost"
                          disabled={saving}
                          onClick={() =>
                            void updateOrder(selected, "refund_declined")
                          }
                        >
                          Decline request
                        </Button>
                      )}
                    </>
                  )}
                </SheetFooter>
              )}
            </>
          )}
        </SheetContent>
      </Sheet>
    </main>
  )
}
