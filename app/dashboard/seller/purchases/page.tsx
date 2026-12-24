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
  ListOrdered,
  MessageSquareText,
  Package,
  PackageCheck,
  ReceiptText,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
  UserRound,
  X,
} from "lucide-react"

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
import { UserAvatar } from "@/components/user-avatar"
import { authClient } from "@/lib/auth-client"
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

type ApiPurchase = {
  _id: string
  listingTitle?: string
  sellerName?: string
  sellerLocation?: string
  amount: number
  orderStatus?: string
  paymentStatus?: string
  createdAt?: string
}

type Purchase = {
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
function toPurchase(item: ApiPurchase): Purchase {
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
    placedAt: formatDate(item.createdAt ?? ""),
    placedOrder: Date.parse(item.createdAt ?? "") || 0,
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
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  )
}

export default function MyPurchasesPage() {
  const { data: session, isPending } = authClient.useSession()
  const role = (session?.user?.role ?? "user") as Role
  const sellerStatus = (session?.user as { sellerStatus?: string | null } | null)
    ?.sellerStatus

  const [purchases, setPurchases] = React.useState<Purchase[]>([])
  const [loading, setLoading] = React.useState(false)
  const [loaded, setLoaded] = React.useState(false)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [statusFilter, setStatusFilter] = React.useState<"all" | OrderStatus>("all")
  const [query, setQuery] = React.useState("")
  const [sort, setSort] = React.useState<"newest" | "amount_desc" | "amount_asc">("newest")
  const [selected, setSelected] = React.useState<Purchase | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (role !== "seller") return
    let cancelled = false

    fetch("/api/orders/my-purchase")
      .then(async (response) => ({
        ok: response.ok,
        payload: (await response.json()) as {
          data?: ApiPurchase[]
          error?: string
        },
      }))
      .then(({ ok, payload }) => {
        if (cancelled) return
        if (!ok || !payload.data) {
          throw new Error(payload.error ?? "Could not load your purchases.")
        }
        setPurchases(payload.data.map(toPurchase))
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : "Could not load your purchases."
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
      all: purchases.length,
      pending: purchases.filter((p) => p.orderStatus === "pending").length,
      confirmed: purchases.filter((p) => p.orderStatus === "confirmed").length,
      shipped: purchases.filter((p) => p.orderStatus === "shipped").length,
      delivered: purchases.filter((p) => p.orderStatus === "delivered").length,
      cancelled: purchases.filter((p) => p.orderStatus === "cancelled").length,
      refunded: purchases.filter((p) => p.orderStatus === "refunded").length,
    }),
    [purchases]
  )

  const totalSpent = React.useMemo(
    () =>
      purchases
        .filter((p) => p.paymentStatus === "paid")
        .reduce((total, p) => total + p.amount, 0),
    [purchases]
  )

  const visiblePurchases = React.useMemo(() => {
    const search = query.trim().toLowerCase()
    const filtered = purchases.filter((purchase) => {
      const matchesStatus =
        statusFilter === "all" || purchase.orderStatus === statusFilter
      const matchesQuery =
        !search ||
        purchase.orderNumber.toLowerCase().includes(search) ||
        purchase.id.toLowerCase().includes(search) ||
        purchase.listingTitle.toLowerCase().includes(search) ||
        purchase.sellerName.toLowerCase().includes(search)
      return matchesStatus && matchesQuery
    })

    return [...filtered].sort((a, b) => {
      if (sort === "amount_desc") return b.amount - a.amount
      if (sort === "amount_asc") return a.amount - b.amount
      return b.placedOrder - a.placedOrder
    })
  }, [purchases, statusFilter, query, sort])

  function clearFilters() {
    setStatusFilter("all")
    setQuery("")
    setSort("newest")
  }

  async function handleRefresh() {
    setLoading(true)
    try {
      const response = await fetch("/api/orders/my-purchase")
      const payload: { data?: ApiPurchase[]; error?: string } = await response.json()
      if (!response.ok || !payload.data) {
        throw new Error(payload.error ?? "Could not load your purchases.")
      }
      setPurchases(payload.data.map(toPurchase))
      setLoadError(null)
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not load your purchases."
      )
    } finally {
      setLoading(false)
      setLoaded(true)
    }
  }

  if (isPending || (role === "seller" && (!loaded || loading))) {
    return (
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-9 w-56" />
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
              My Purchases is available to seller accounts. Sign in with a seller account to continue.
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
              <ListOrdered className="size-5" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  My Purchases
                </h1>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Orders you placed as a buyer, their payment status, and delivery progress.
              </p>
            </div>
          </div>
        </div>
        <Button
          variant="outline"
          render={<Link href="/dashboard/seller/sales" />}
          nativeButton={false}
        >
          <Package className="size-4" aria-hidden="true" />
          My Sales
        </Button>
      </div>

      {loadError ? (
        <Card className="mt-6">
          <CardContent className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <CircleAlert className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Could not load your purchases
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

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-start gap-3 rounded-xl border border-primary/20 bg-brand-soft px-4 py-3 text-sm text-primary"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {/* Summary tiles */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total spent",
            value: formatPrice(totalSpent),
            hint: "Paid orders only",
            icon: Banknote,
            tone: "bg-brand-soft text-primary",
          },
          {
            label: "Orders placed",
            value: String(counts.all),
            hint: "Across all statuses",
            icon: ListOrdered,
            tone: "bg-[#EEF5FB] text-[#215C8C]",
          },
          {
            label: "On the way",
            value: String(counts.shipped),
            hint: "Shipped by sellers",
            icon: Truck,
            tone: "bg-[#FDF5E3] text-[#9A6B08]",
          },
          {
            label: "Delivered",
            value: String(counts.delivered),
            hint: "Ready to review",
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
                  placeholder="Order ID, item or seller"
                  aria-label="Search purchases"
                  className="pl-9"
                />
              </div>
              <div className="relative">
                <ArrowUpDown
                  className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <select
                  aria-label="Sort purchases"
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
                aria-label="Refresh purchases"
                onClick={() => void handleRefresh()}
              >
                <RefreshCw className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Purchases table */}
      {visiblePurchases.length === 0 ? (
        <Card className="mt-6">
          <CardContent className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-brand-soft text-primary">
              <ListOrdered className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              {query || statusFilter !== "all"
                ? "No purchases match your filters"
                : "No purchases yet"}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {query || statusFilter !== "all"
                ? "Try another search or clear your filters to see all your orders."
                : "Items you buy from other sellers will appear here once checkout is available."}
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
                  <th className="px-4 py-3">Seller</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="py-3 pr-5 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visiblePurchases.map((purchase) => (
                  <tr
                    key={purchase.id}
                    className="border-b border-border transition-colors last:border-0 hover:bg-muted/20"
                  >
                    <td className="py-3.5 pr-4 pl-5">
                      <p className="font-medium text-foreground">{purchase.orderNumber}</p>
                      <p className="text-xs text-muted-foreground">{purchase.placedAt}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="max-w-56 truncate font-medium text-foreground">
                        {purchase.listingTitle}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar name={purchase.sellerName} className="size-8 text-xs" />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">{purchase.sellerName}</p>
                          <p className="truncate text-xs text-muted-foreground">{purchase.sellerLocation}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#D96A32]">
                      {formatPrice(purchase.amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <PaymentStatusLabel status={purchase.paymentStatus} />
                    </td>
                    <td className="px-4 py-3.5">
                      <OrderStatusBadge status={purchase.orderStatus} />
                    </td>
                    <td className="py-3.5 pr-5 pl-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2.5 text-xs"
                          onClick={() => setSelected(purchase)}
                        >
                          Details
                        </Button>
                        {purchase.orderStatus === "shipped" && (
                          <Button
                            size="sm"
                            className="h-8 px-2.5 text-xs"
                            onClick={() =>
                              setNotice(
                                `${purchase.orderNumber}: mark as delivered is not connected yet — who marks an order delivered is still an open decision.`
                              )
                            }
                          >
                            <PackageCheck className="size-3.5" aria-hidden="true" />
                            Mark delivered
                          </Button>
                        )}
                        {purchase.orderStatus === "delivered" && (
                          <Button
                            size="sm"
                            className="h-8 px-2.5 text-xs"
                            onClick={() =>
                              setNotice(
                                `Leave a review for "${purchase.orderNumber}" is not connected yet.`
                              )
                            }
                          >
                            <MessageSquareText className="size-3.5" aria-hidden="true" />
                            Leave a review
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
            aria-labelledby="purchase-details-title"
            className="flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-border bg-card shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border p-6">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Purchase details</p>
                <h2 id="purchase-details-title" className="mt-1 text-xl font-semibold text-foreground">
                  {selected.orderNumber}
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">Placed {selected.placedAt}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close purchase details"
                className="rounded-md p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div className="flex flex-wrap items-center gap-2">
                <OrderStatusBadge status={selected.orderStatus} />
                <PaymentStatusLabel status={selected.paymentStatus} />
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
                  <CardTitle className="text-sm">Seller</CardTitle>
                  <CardDescription>Seller name and location from the order record.</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center gap-3">
                  <UserAvatar name={selected.sellerName} className="size-10" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{selected.sellerName}</p>
                    <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <UserRound className="size-3" aria-hidden="true" />
                      {selected.sellerLocation}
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
                {selected.orderStatus === "shipped" && (
                  <Button
                    onClick={() =>
                      setNotice(
                        `${selected.orderNumber}: mark as delivered is not connected yet — who marks an order delivered is still an open decision.`
                      )
                    }
                  >
                    <PackageCheck className="size-4" aria-hidden="true" />
                    Mark as delivered
                  </Button>
                )}
                {selected.orderStatus === "delivered" && (
                  <Button
                    onClick={() =>
                      setNotice(
                        `Leave a review for "${selected.orderNumber}" is not connected yet.`
                      )
                    }
                  >
                    <MessageSquareText className="size-4" aria-hidden="true" />
                    Leave a review
                  </Button>
                )}
                {selected.paymentStatus === "paid" && (
                  <Button
                    variant="outline"
                    onClick={() =>
                      setNotice(
                        `Receipt download for "${selected.orderNumber}" is not connected yet.`
                      )
                    }
                  >
                    <ReceiptText className="size-4" aria-hidden="true" />
                    Download receipt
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
