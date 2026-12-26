"use client"

import Link from "next/link"
import * as React from "react"
import {
  ArrowLeft,
  ArrowUpDown,
  Banknote,
  CheckCircle2,
  CircleAlert,
  Clock3,
  CreditCard,
  Package,
  PackageCheck,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
  UserRound,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { Pagination } from "@/components/pagination"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { RefundLabel } from "@/components/orders/order-status"
import { UserAvatar } from "@/components/user-avatar"
import { usePagination } from "@/hooks/use-pagination"
import { authClient } from "@/lib/auth-client"
import { confirmDelivery, type RefundStatus } from "@/lib/orders"
import { cn } from "@/lib/utils"

type Role = "user" | "seller" | "admin"
type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded"
type PaymentStatus = "pending" | "paid" | "failed" | "refunded"

type ApiSale = {
  _id: string
  listingTitle?: string
  buyerName?: string
  buyerLocation?: string
  amount: number
  orderStatus?: string
  paymentStatus?: string
  createdAt?: string
  refundStatus?: RefundStatus
}

type Sale = {
  id: string
  orderNumber: string
  listingTitle: string
  buyerName: string
  buyerLocation: string
  amount: number
  orderStatus: OrderStatus
  paymentStatus: PaymentStatus
  placedAt: string
  placedOrder: number
  refundStatus?: RefundStatus
}

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
]
const PAYMENT_STATUSES: PaymentStatus[] = ["pending", "paid", "failed", "refunded"]

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

// Maps an order document from Express/MongoDB into the shape used by this page.
function toSale(item: ApiSale): Sale {
  const id = String(item._id)
  return {
    id,
    orderNumber: `#${id.slice(-6).toUpperCase()}`,
    listingTitle: item.listingTitle || "Listing",
    buyerName: item.buyerName || "Buyer",
    buyerLocation: item.buyerLocation || "Location not provided",
    amount: Number(item.amount) || 0,
    orderStatus: ORDER_STATUSES.includes(item.orderStatus as OrderStatus)
      ? (item.orderStatus as OrderStatus)
      : "pending",
    paymentStatus: PAYMENT_STATUSES.includes(item.paymentStatus as PaymentStatus)
      ? (item.paymentStatus as PaymentStatus)
      : "pending",
    placedAt: formatDate(item.createdAt ?? ""),
    placedOrder: Date.parse(item.createdAt ?? "") || 0,
    refundStatus: item.refundStatus,
  }
}

const STATUS_FILTERS: { value: "all" | OrderStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
]

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "border-[#D89A1E]/35 bg-[#FDF5E3] text-[#9A6B08]",
  confirmed: "border-[#2F7DBA]/30 bg-[#EEF5FB] text-[#215C8C]",
  shipped: "border-[#1F7A5A]/30 bg-[#E7F3EE] text-[#18634A]",
  delivered: "border-[#1E8E5A]/35 bg-[#E7F3EE] text-[#18634A]",
  cancelled: "border-border bg-muted text-muted-foreground",
  refunded: "border-[#D9534F]/30 bg-[#FCECEB] text-[#B43B37]",
}

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
}

const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  paid: "text-[#18634A]",
  pending: "text-[#9A6B08]",
  failed: "text-[#B43B37]",
  refunded: "text-[#B43B37]",
}

function formatPrice(value: number) {
  return `£${value.toLocaleString("en-GB", { maximumFractionDigits: 2 })}`
}

function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5 border px-2 py-0.5 text-xs font-medium", ORDER_STATUS_STYLES[status])}
    >
      {status === "pending" && <Clock3 className="size-3" aria-hidden="true" />}
      {status === "confirmed" && <CheckCircle2 className="size-3" aria-hidden="true" />}
      {status === "shipped" && <Truck className="size-3" aria-hidden="true" />}
      {status === "delivered" && <PackageCheck className="size-3" aria-hidden="true" />}
      {(status === "cancelled" || status === "refunded") && (
        <CircleAlert className="size-3" aria-hidden="true" />
      )}
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  )
}

function PaymentStatusLabel({ status }: { status: PaymentStatus }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium capitalize", PAYMENT_STATUS_STYLES[status])}>
      <span className={cn("size-1.5 rounded-full bg-current")} aria-hidden="true" />
      {status}
    </span>
  )
}

export default function MySalesPage() {
  const { data: session, isPending } = authClient.useSession()
  const role = (session?.user?.role ?? "user") as Role
  const sellerStatus = (session?.user as { sellerStatus?: string | null } | null)
    ?.sellerStatus

  const [sales, setSales] = React.useState<Sale[]>([])
  const [loading, setLoading] = React.useState(false)
  const [loaded, setLoaded] = React.useState(false)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [savingId, setSavingId] = React.useState<string | null>(null)
  const [statusFilter, setStatusFilter] = React.useState<"all" | OrderStatus>("all")
  const [query, setQuery] = React.useState("")
  const [sort, setSort] = React.useState<"newest" | "amount_desc" | "amount_asc">("newest")
  const paginate = usePagination(`${query}|${statusFilter}|${sort}`)
  const [selected, setSelected] = React.useState<Sale | null>(null)

  React.useEffect(() => {
    if (role !== "seller") return
    let cancelled = false

    fetch("/api/orders/sales")
      .then(async (response) => ({
        ok: response.ok,
        payload: (await response.json()) as {
          data?: ApiSale[]
          error?: string
        },
      }))
      .then(({ ok, payload }) => {
        if (cancelled) return
        if (!ok || !payload.data) {
          throw new Error(payload.error ?? "Could not load your sales.")
        }
        setSales(payload.data.map(toSale))
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : "Could not load your sales."
          )
        }
      })
      .finally(() => {
        if (!cancelled) setLoaded(true)
      })

    return () => {
      cancelled = true
    }
  }, [role])

  React.useEffect(() => {
    if (!selected) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelected(null)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [selected])

  const counts = React.useMemo(
    () => ({
      all: sales.length,
      pending: sales.filter((s) => s.orderStatus === "pending").length,
      confirmed: sales.filter((s) => s.orderStatus === "confirmed").length,
      shipped: sales.filter((s) => s.orderStatus === "shipped").length,
      delivered: sales.filter((s) => s.orderStatus === "delivered").length,
      cancelled: sales.filter((s) => s.orderStatus === "cancelled").length,
      refunded: sales.filter((s) => s.orderStatus === "refunded").length,
    }),
    [sales]
  )

  const paidRevenue = React.useMemo(
    () =>
      sales
        .filter((s) => s.paymentStatus === "paid")
        .reduce((total, s) => total + s.amount, 0),
    [sales]
  )

  const visibleSales = React.useMemo(() => {
    const search = query.trim().toLowerCase()
    const filtered = sales.filter((sale) => {
      const matchesStatus =
        statusFilter === "all" || sale.orderStatus === statusFilter
      const matchesQuery =
        !search ||
        sale.orderNumber.toLowerCase().includes(search) ||
        sale.id.toLowerCase().includes(search) ||
        sale.listingTitle.toLowerCase().includes(search) ||
        sale.buyerName.toLowerCase().includes(search)
      return matchesStatus && matchesQuery
    })

    return [...filtered].sort((a, b) => {
      if (sort === "amount_desc") return b.amount - a.amount
      if (sort === "amount_asc") return a.amount - b.amount
      return b.placedOrder - a.placedOrder
    })
  }, [sales, statusFilter, query, sort])
  const { pageItems, paging } = paginate(visibleSales)

  function clearFilters() {
    setStatusFilter("all")
    setQuery("")
    setSort("newest")
  }

  async function handleRefresh() {
    setLoading(true)
    try {
      const response = await fetch("/api/orders/sales")
      const payload: { data?: ApiSale[]; error?: string } = await response.json()
      if (!response.ok || !payload.data) {
        throw new Error(payload.error ?? "Could not load your sales.")
      }
      setSales(payload.data.map(toSale))
      setLoadError(null)
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not load your sales."
      )
    } finally {
      setLoading(false)
      setLoaded(true)
    }
  }

  async function markShipped(sale: Sale) {
    setSavingId(sale.id)
    try {
      const response = await fetch(
        `/api/orders/${encodeURIComponent(sale.id)}/ship`,
        { method: "PATCH" }
      )
      const payload: { error?: string } = await response.json()
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not mark the order as shipped.")
      }
      setSales((prev) =>
        prev.map((item) =>
          item.id === sale.id ? { ...item, orderStatus: "shipped" } : item
        )
      )
      setSelected((prev) =>
        prev?.id === sale.id ? { ...prev, orderStatus: "shipped" } : prev
      )
      toast.success(`${sale.orderNumber} marked as shipped.`)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not mark the order as shipped."
      )
    } finally {
      setSavingId(null)
    }
  }

  async function markDelivered(sale: Sale) {
    setSavingId(sale.id)
    try {
      const updated = toSale(await confirmDelivery(sale.id))
      setSales((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      )
      setSelected((prev) => (prev?.id === updated.id ? updated : prev))
      toast.success(`${sale.orderNumber} marked as delivered.`)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not mark the order as delivered."
      )
    } finally {
      setSavingId(null)
    }
  }

  if (isPending || (role === "seller" && (!loaded || loading))) {
    return (
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-9 w-52" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </main>
    )
  }

  if (role !== "seller") {
    return (
      <main className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-soft text-primary">
              <ShieldCheck className="size-6" aria-hidden="true" />
            </span>
            <CardTitle className="mt-3">Seller access required</CardTitle>
            <CardDescription>
              My Sales is available to seller accounts. Sign in with a seller account to continue.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center gap-2.5">
            <Button render={<Link href="/dashboard" />} nativeButton={false}>
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Button
            variant="ghost"
            size="sm"
            render={<Link href="/dashboard" />}
            nativeButton={false}
            className="-ml-2"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Dashboard
          </Button>
          <div className="mt-2 flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-primary">
              <ShoppingBag className="size-5" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  My Sales
                </h1>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Track orders for your items, payment status, and what needs shipping.
              </p>
            </div>
          </div>
        </div>
        <Button
          variant="outline"
          render={<Link href="/dashboard/seller/my-listings" />}
          nativeButton={false}
        >
          <Package className="size-4" aria-hidden="true" />
          My Listings
        </Button>
      </div>

      {loadError ? (
        <Card className="mt-6">
          <CardContent className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <CircleAlert className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Could not load your sales
            </h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">{loadError}</p>
            <Button variant="outline" className="mt-5" onClick={() => void handleRefresh()}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : (
      <>
      {sellerStatus === "pending" && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#D89A1E]/30 bg-[#FDF5E3] px-4 py-3 text-sm text-[#9A6B08]">
          <Clock3 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>Your seller account is pending admin approval.</p>
        </div>
      )}

      {/* Summary tiles */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Paid revenue",
            value: formatPrice(paidRevenue),
            hint: "Excludes refunds",
            icon: Banknote,
            tone: "bg-brand-soft text-primary",
          },
          {
            label: "Orders received",
            value: String(counts.all),
            hint: "Across all statuses",
            icon: ShoppingBag,
            tone: "bg-[#EEF5FB] text-[#215C8C]",
          },
          {
            label: "Ready to ship",
            value: String(counts.confirmed),
            hint: "Paid & awaiting dispatch",
            icon: Truck,
            tone: "bg-[#FDF5E3] text-[#9A6B08]",
          },
          {
            label: "Delivered",
            value: String(counts.delivered),
            hint: "Completed orders",
            icon: PackageCheck,
            tone: "bg-[#E7F3EE] text-[#18634A]",
          },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} className="transition-shadow hover:shadow-sm">
              <CardContent className="flex items-center gap-3.5 pt-5">
                <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", stat.tone)}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                  <p className="mt-0.5 text-2xl font-semibold tracking-tight text-foreground">
                    {stat.value}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">{stat.hint}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Toolbar */}
      <Card className="mt-6">
        <CardContent className="space-y-4 pt-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by order status">
              {STATUS_FILTERS.map((filter) => {
                const active = statusFilter === filter.value
                return (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() => setStatusFilter(filter.value)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex min-h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                    )}
                  >
                    {filter.label}
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[11px] tabular-nums",
                        active ? "bg-white/20" : "bg-muted text-muted-foreground"
                      )}
                    >
                      {counts[filter.value]}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Order ID, item or buyer"
                  aria-label="Search sales"
                  className="pl-9"
                />
              </div>
              <div className="relative">
                <ArrowUpDown
                  className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <select
                  aria-label="Sort sales"
                  value={sort}
                  onChange={(e) =>
                    setSort(e.target.value as "newest" | "amount_desc" | "amount_asc")
                  }
                  className="h-9 rounded-lg border border-input bg-background py-1 pr-3 pl-8 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
                >
                  <option value="newest">Newest first</option>
                  <option value="amount_desc">Amount: high to low</option>
                  <option value="amount_asc">Amount: low to high</option>
                </select>
              </div>
              <Button
                variant="outline"
                size="icon"
                className="size-9"
                aria-label="Refresh sales"
                onClick={() => void handleRefresh()}
              >
                <RefreshCw className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Orders table */}
      {visibleSales.length === 0 ? (
        <Card className="mt-6">
          <CardContent className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-brand-soft text-primary">
              <ShoppingBag className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              {query || statusFilter !== "all"
                ? "No sales match your filters"
                : "No sales yet"}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {query || statusFilter !== "all"
                ? "Try another search or clear your filters to see all orders."
                : "Orders for your listings will appear here once buyers check out."}
            </p>
            {(query || statusFilter !== "all") && (
              <Button variant="outline" className="mt-5" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="mt-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-left text-xs font-medium text-muted-foreground">
                  <th className="py-3 pr-4 pl-5">Order</th>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="py-3 pr-5 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((sale) => (
                  <tr
                    key={sale.id}
                    className="border-b border-border transition-colors last:border-0 hover:bg-muted/20"
                  >
                    <td className="py-3.5 pr-4 pl-5">
                      <p className="font-medium text-foreground">{sale.orderNumber}</p>
                      <p className="text-xs text-muted-foreground">{sale.placedAt}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="max-w-56 truncate font-medium text-foreground">
                        {sale.listingTitle}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar name={sale.buyerName} className="size-8 text-xs" />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">{sale.buyerName}</p>
                          <p className="truncate text-xs text-muted-foreground">{sale.buyerLocation}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#D96A32]">
                      {formatPrice(sale.amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <PaymentStatusLabel status={sale.paymentStatus} />
                    </td>
                    <td className="px-4 py-3.5">
                      <OrderStatusBadge status={sale.orderStatus} />
                      <RefundLabel status={sale.refundStatus} />
                    </td>
                    <td className="py-3.5 pr-5 pl-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2.5 text-xs"
                          onClick={() => setSelected(sale)}
                        >
                          Details
                        </Button>
                        {sale.orderStatus === "confirmed" &&
                          sale.paymentStatus === "paid" &&
                          sale.refundStatus !== "requested" && (
                            <Button
                              size="sm"
                              className="h-8 px-2.5 text-xs"
                              disabled={savingId === sale.id}
                              onClick={() => void markShipped(sale)}
                            >
                              <Truck className="size-3.5" aria-hidden="true" />
                              {savingId === sale.id ? "Saving…" : "Mark shipped"}
                            </Button>
                          )}
                        {sale.orderStatus === "shipped" && (
                          <Button
                            size="sm"
                            className="h-8 px-2.5 text-xs"
                            disabled={savingId === sale.id}
                            onClick={() => void markDelivered(sale)}
                          >
                            <PackageCheck className="size-3.5" aria-hidden="true" />
                            {savingId === sale.id ? "Saving…" : "Mark delivered"}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      <Pagination {...paging} />

      {/* Order details drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-foreground/40 backdrop-blur-xs"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelected(null)
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="sale-details-title"
            className="flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-border bg-card shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border p-6">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Order details</p>
                <h2 id="sale-details-title" className="mt-1 text-xl font-semibold text-foreground">
                  {selected.orderNumber}
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">Placed {selected.placedAt}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close order details"
                className="rounded-md p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div className="flex flex-wrap items-center gap-2">
                <OrderStatusBadge status={selected.orderStatus} />
                <PaymentStatusLabel status={selected.paymentStatus} />
                <RefundLabel status={selected.refundStatus} />
              </div>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Item</CardTitle>
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-3 text-sm">
                  <p className="font-medium text-foreground">{selected.listingTitle}</p>
                  <p className="shrink-0 font-semibold text-[#D96A32]">
                    {formatPrice(selected.amount)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Buyer</CardTitle>
                  <CardDescription>Buyer name and location from the order record.</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center gap-3">
                  <UserAvatar name={selected.buyerName} className="size-10" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{selected.buyerName}</p>
                    <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <UserRound className="size-3" aria-hidden="true" />
                      {selected.buyerLocation}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Payment</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Method</span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                      <CreditCard className="size-3.5" aria-hidden="true" />
                      Stripe
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount</span>
                    <span className="font-semibold text-foreground">{formatPrice(selected.amount)}</span>
                  </div>
                </CardContent>
              </Card>

              <div>
                <p className="text-sm font-medium text-foreground">Order timeline</p>
                <ol className="mt-3 space-y-3 border-l border-border pl-4 text-xs">
                  {[
                    { label: "Order placed", done: true },
                    {
                      label: "Payment confirmed",
                      done: selected.paymentStatus === "paid",
                    },
                    {
                      label: "Shipped by seller",
                      done: ["shipped", "delivered"].includes(selected.orderStatus),
                    },
                    {
                      label: "Delivered",
                      done: selected.orderStatus === "delivered",
                    },
                  ].map((step, index) => (
                    <li key={step.label} className="relative">
                      <span
                        className={cn(
                          "absolute -left-[21px] top-0.5 flex size-3 items-center justify-center rounded-full border-2",
                          step.done
                            ? "border-primary bg-primary"
                            : "border-border bg-card"
                        )}
                      />
                      <p className={cn("font-medium", step.done ? "text-foreground" : "text-muted-foreground")}>
                        {index + 1}. {step.label}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-col gap-2">
                {selected.orderStatus === "confirmed" &&
                  selected.paymentStatus === "paid" &&
                  selected.refundStatus !== "requested" && (
                    <Button
                      disabled={savingId === selected.id}
                      onClick={() => void markShipped(selected)}
                    >
                      <Truck className="size-4" aria-hidden="true" />
                      {savingId === selected.id ? "Saving…" : "Mark as shipped"}
                    </Button>
                  )}
                {selected.orderStatus === "shipped" && (
                  <Button
                    disabled={savingId === selected.id}
                    onClick={() => void markDelivered(selected)}
                  >
                    <PackageCheck className="size-4" aria-hidden="true" />
                    {savingId === selected.id ? "Saving…" : "Mark as delivered"}
                  </Button>
                )}
                <Button variant="outline" onClick={() => setSelected(null)}>
                  Close
                </Button>
              </div>
            </div>
          </aside>
        </div>
      )}
      </>
      )}
    </main>
  )
}
