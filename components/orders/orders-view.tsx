"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowUpDown,
  Banknote,
  CircleAlert,
  ListOrdered,
  Loader2,
  Package,
  PackageCheck,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react"
import { toast } from "sonner"

import { DashboardPageHeader } from "@/components/dashboard-page-header"
import {
  OrderStatusBadge,
  ORDER_STATUS_FILTERS,
  PaymentStatusLabel,
  RefundLabel,
} from "@/components/orders/order-status"
import { Pagination } from "@/components/pagination"
import { LeaveReviewButton } from "@/components/reviews/leave-review-button"
import { StatusNotice } from "@/components/status-notice"
import { UserAvatar } from "@/components/user-avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { usePagination } from "@/hooks/use-pagination"
import { authClient } from "@/lib/auth-client"
import {
  confirmDelivery,
  formatPrice,
  toOrderView,
  type ApiOrder,
  type OrderStatus,
  type OrderView,
} from "@/lib/orders"
import { cn } from "@/lib/utils"

export type OrdersViewMode = "buyer" | "seller"

type Role = "user" | "seller" | "admin"
type SortOption = "newest" | "amount_desc" | "amount_asc"

const CONFIG: Record<
  OrdersViewMode,
  { title: string; description: string; allowedRoles: Role[] }
> = {
  buyer: {
    title: "My Orders",
    description: "Orders you placed, their payment status, and delivery progress.",
    allowedRoles: ["user", "seller"],
  },
  seller: {
    title: "My Purchases",
    description:
      "Orders you placed as a buyer, their payment status, and delivery progress.",
    allowedRoles: ["seller"],
  },
}

export function OrdersView({ mode }: { mode: OrdersViewMode }) {
  const config = CONFIG[mode]
  const { data: session, isPending } = authClient.useSession()
  const role = (session?.user?.role ?? "user") as Role
  const sellerStatus = (session?.user as { sellerStatus?: string | null } | null)
    ?.sellerStatus

  const [orders, setOrders] = React.useState<OrderView[]>([])
  const [loading, setLoading] = React.useState(false)
  const [loaded, setLoaded] = React.useState(false)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [statusFilter, setStatusFilter] = React.useState<"all" | OrderStatus>(
    "all"
  )
  const [query, setQuery] = React.useState("")
  const [sort, setSort] = React.useState<SortOption>("newest")
  const paginate = usePagination(`${query}|${statusFilter}|${sort}`)
  const [deliveringId, setDeliveringId] = React.useState<string | null>(null)

  const allowed = config.allowedRoles.includes(role)

  const loadOrders = React.useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/orders/my-purchase")
      const payload: { data?: ApiOrder[]; error?: string } =
        await response.json()
      if (!response.ok || !payload.data) {
        throw new Error(payload.error ?? "Could not load your orders.")
      }
      setOrders(payload.data.map(toOrderView))
      setLoadError(null)
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not load your orders."
      )
    } finally {
      setLoading(false)
      setLoaded(true)
    }
  }, [])

  React.useEffect(() => {
    if (!allowed) return
    let cancelled = false

    fetch("/api/orders/my-purchase")
      .then(async (response) => ({
        ok: response.ok,
        payload: (await response.json()) as {
          data?: ApiOrder[]
          error?: string
        },
      }))
      .then(({ ok, payload }) => {
        if (cancelled) return
        if (!ok || !payload.data) {
          throw new Error(payload.error ?? "Could not load your orders.")
        }
        setOrders(payload.data.map(toOrderView))
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : "Could not load your orders."
          )
        }
      })
      .finally(() => {
        if (!cancelled) setLoaded(true)
      })

    return () => {
      cancelled = true
    }
  }, [allowed])

  const counts = React.useMemo(
    () => ({
      all: orders.length,
      pending: orders.filter((o) => o.orderStatus === "pending").length,
      confirmed: orders.filter((o) => o.orderStatus === "confirmed").length,
      shipped: orders.filter((o) => o.orderStatus === "shipped").length,
      delivered: orders.filter((o) => o.orderStatus === "delivered").length,
      cancelled: orders.filter((o) => o.orderStatus === "cancelled").length,
      refunded: orders.filter((o) => o.orderStatus === "refunded").length,
    }),
    [orders]
  )

  const totalSpent = React.useMemo(
    () =>
      orders
        .filter((o) => o.paymentStatus === "paid")
        .reduce((total, o) => total + o.amount, 0),
    [orders]
  )

  const visibleOrders = React.useMemo(() => {
    const search = query.trim().toLowerCase()
    const filtered = orders.filter((order) => {
      const matchesStatus =
        statusFilter === "all" || order.orderStatus === statusFilter
      const matchesQuery =
        !search ||
        order.orderNumber.toLowerCase().includes(search) ||
        order.id.toLowerCase().includes(search) ||
        order.listingTitle.toLowerCase().includes(search) ||
        order.sellerName.toLowerCase().includes(search)
      return matchesStatus && matchesQuery
    })

    return [...filtered].sort((a, b) => {
      if (sort === "amount_desc") return b.amount - a.amount
      if (sort === "amount_asc") return a.amount - b.amount
      return b.placedOrder - a.placedOrder
    })
  }, [orders, statusFilter, query, sort])
  const { pageItems, paging } = paginate(visibleOrders)

  function clearFilters() {
    setStatusFilter("all")
    setQuery("")
    setSort("newest")
  }

  async function handleMarkDelivered(order: OrderView) {
    setDeliveringId(order.id)
    try {
      const updated = toOrderView(await confirmDelivery(order.id))
      setOrders((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      toast.success(
        `${order.orderNumber}: delivery confirmed. You and the seller have been notified.`
      )
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not confirm delivery."
      )
    } finally {
      setDeliveringId(null)
    }
  }

  if (isPending || (allowed && (!loaded || loading))) {
    return (
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-9 w-44" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </main>
    )
  }

  if (!allowed) {
    return (
      <main className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-soft text-primary">
              <ShieldCheck className="size-6" aria-hidden="true" />
            </span>
            <CardTitle className="mt-3">Buyer access required</CardTitle>
            <CardDescription>
              Sign in with a buyer or seller account to view your orders.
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
      <DashboardPageHeader
        title={config.title}
        description={config.description}
        action={
          mode === "seller" ? (
            <Button
              variant="outline"
              render={<Link href="/dashboard/seller/sales" />}
              nativeButton={false}
            >
              <Package className="size-4" aria-hidden="true" />
              My Sales
            </Button>
          ) : undefined
        }
      />

      {loadError ? (
        <Card className="mt-6">
          <CardContent className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <CircleAlert className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Could not load your orders
            </h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {loadError}
            </p>
            <Button
              variant="outline"
              className="mt-5"
              onClick={() => void loadOrders()}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {sellerStatus === "pending" && (
            <StatusNotice tone="warning" className="mt-6">
              Your seller account is pending admin approval.
            </StatusNotice>
          )}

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
                    <span
                      className={cn(
                        "flex size-11 shrink-0 items-center justify-center rounded-xl",
                        stat.tone
                      )}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-foreground">
                        {stat.label}
                      </p>
                      <p className="mt-0.5 text-2xl font-semibold tracking-tight text-foreground">
                        {stat.value}
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {stat.hint}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <Card className="mt-6">
            <CardContent className="space-y-4 pt-5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="Filter by order status"
                >
                  {ORDER_STATUS_FILTERS.map((filter) => {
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
                            active
                              ? "bg-white/20"
                              : "bg-muted text-muted-foreground"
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
                      aria-label="Search orders"
                      className="pl-9"
                    />
                  </div>
                  <div className="relative">
                    <ArrowUpDown
                      className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <select
                      aria-label="Sort orders"
                      value={sort}
                      onChange={(e) => setSort(e.target.value as SortOption)}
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
                    aria-label="Refresh orders"
                    disabled={loading}
                    onClick={() => void loadOrders()}
                  >
                    {loading ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <RefreshCw className="size-4" aria-hidden="true" />
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {visibleOrders.length === 0 ? (
            <Card className="mt-6">
              <CardContent className="flex flex-col items-center px-6 py-16 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-brand-soft text-primary">
                  <ListOrdered className="size-6" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-lg font-semibold text-foreground">
                  {query || statusFilter !== "all"
                    ? "No orders match your filters"
                    : "No orders yet"}
                </h2>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  {query || statusFilter !== "all"
                    ? "Try another search or clear your filters to see all your orders."
                    : "Items you buy will appear here once checkout is available."}
                </p>
                {query || statusFilter !== "all" ? (
                  <Button variant="outline" className="mt-5" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : null}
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
                    {pageItems.map((order) => (
                      <tr
                        key={order.id}
                        className="border-b border-border transition-colors last:border-0 hover:bg-muted/20"
                      >
                        <td className="py-3.5 pr-4 pl-5">
                          <p className="font-medium text-foreground">
                            {order.orderNumber}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {order.placedAt}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="max-w-56 truncate font-medium text-foreground">
                            {order.listingTitle}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <UserAvatar
                              name={order.sellerName}
                              className="size-8 text-xs"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-foreground">
                                {order.sellerName}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">
                                {order.sellerLocation}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-[#D96A32]">
                          {formatPrice(order.amount)}
                        </td>
                        <td className="px-4 py-3.5">
                          <PaymentStatusLabel status={order.paymentStatus} />
                        </td>
                        <td className="px-4 py-3.5">
                          <OrderStatusBadge status={order.orderStatus} />
                          <RefundLabel status={order.refundStatus} />
                        </td>
                        <td className="py-3.5 pr-5 pl-4">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2.5 text-xs"
                              render={
                                <Link
                                  href={`/dashboard/user/orders/${order.id}`}
                                />
                              }
                              nativeButton={false}
                            >
                              Details
                            </Button>
                            {order.orderStatus === "shipped" ? (
                              <Button
                                size="sm"
                                className="h-8 px-2.5 text-xs"
                                disabled={deliveringId === order.id}
                                onClick={() => void handleMarkDelivered(order)}
                              >
                                {deliveringId === order.id ? (
                                  <Loader2
                                    className="size-3.5 animate-spin"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <PackageCheck
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                )}
                                {deliveringId === order.id
                                  ? "Confirming…"
                                  : "Mark delivered"}
                              </Button>
                            ) : null}
                            {order.orderStatus === "delivered" && !order.reviewed ? (
                              <LeaveReviewButton
                                orderId={order.id}
                                className="h-8 px-2.5 text-xs"
                              />
                            ) : null}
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
        </>
      )}
    </main>
  )
}
