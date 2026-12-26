"use client"

import * as React from "react"
import { RefreshCw, Search } from "lucide-react"

import { AdminOnly } from "@/components/admin-only"
import { DashboardPageHeader } from "@/components/dashboard-page-header"
import { PaymentStatusLabel } from "@/components/orders/order-status"
import { Pagination } from "@/components/pagination"
import { StatusNotice } from "@/components/status-notice"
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
import {
  formatOrderDate,
  formatPrice,
  PAYMENT_STATUSES,
  type PaymentStatus,
} from "@/lib/orders"
import { cn } from "@/lib/utils"

type Payment = {
  _id: string
  orderId: string
  transactionId: string
  amount: number
  method: string
  status: PaymentStatus
  createdAt: string
}

type Order = { _id: string; buyerName?: string; sellerName?: string }

type Transaction = Payment & {
  orderNumber: string
  buyerName: string
  sellerName: string
}

async function loadList<T>(url: string): Promise<T[]> {
  const response = await fetch(url)
  const payload: { data?: T[]; error?: string } = await response.json()
  if (!response.ok || !payload.data) {
    throw new Error(payload.error ?? "Could not load transactions.")
  }
  return payload.data
}

// A payment only stores its order id, so the names come from the order.
async function loadTransactions(): Promise<Transaction[]> {
  const [payments, orders] = await Promise.all([
    loadList<Payment>("/api/admin/transactions"),
    loadList<Order>("/api/admin/orders"),
  ])

  return payments
    .map((payment) => {
      const order = orders.find((item) => item._id === payment.orderId)
      return {
        ...payment,
        orderNumber: `#${payment.orderId.slice(-6).toUpperCase()}`,
        buyerName: order?.buyerName || "Buyer",
        sellerName: order?.sellerName || "Seller",
      }
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)) // newest first
}

export default function AdminTransactionsPage() {
  return (
    <AdminOnly message="Only admins can view transactions.">
      <AdminTransactionsView />
    </AdminOnly>
  )
}

function AdminTransactionsView() {
  const [transactions, setTransactions] = React.useState<Transaction[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [reloadKey, setReloadKey] = React.useState(0)
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState<"all" | PaymentStatus>("all")
  const paginate = usePagination(`${search}|${status}`)

  // Runs when the page opens, and again when Refresh changes reloadKey.
  React.useEffect(() => {
    let cancelled = false

    loadTransactions()
      .then((data) => {
        if (!cancelled) setTransactions(data)
      })
      .catch((error) => {
        if (!cancelled) setError(error.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  function handleRefresh() {
    setError("")
    setLoading(true)
    setReloadKey((key) => key + 1)
  }

  // Revenue counts only paid transactions, not pending, failed or refunded.
  const paid = transactions.filter((item) => item.status === "paid")
  const revenue = paid.reduce((total, item) => total + item.amount, 0)

  const query = search.trim().toLowerCase()
  const visible = transactions.filter(
    (item) =>
      (status === "all" || item.status === status) &&
      [
        item.transactionId,
        item.orderNumber,
        item.orderId,
        item.buyerName,
        item.sellerName,
      ].some((text) => text.toLowerCase().includes(query))
  )
  const { pageItems, paging } = paginate(visible)

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <DashboardPageHeader
        title="Manage Transactions"
        description="View every payment and the total revenue."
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

      {error && (
        <StatusNotice tone="error" role="alert" className="mt-4">
          {error}
        </StatusNotice>
      )}

      {!loading && !error && (
        <Card className="mt-6 sm:max-w-xs">
          <CardHeader>
            <CardDescription>Total revenue</CardDescription>
            <CardTitle className="text-2xl">{formatPrice(revenue)}</CardTitle>
            <CardDescription>Paid transactions: {paid.length}</CardDescription>
          </CardHeader>
        </Card>
      )}

      <Card className="mt-6">
        <CardHeader className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-80">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transaction, order, buyer, seller"
              aria-label="Search transactions"
              className="pl-9"
            />
          </div>
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => setStatus(e.target.value as "all" | PaymentStatus)}
            className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground capitalize outline-none focus:border-ring focus:ring-3 focus:ring-ring/15"
          >
            <option value="all">All statuses</option>
            {PAYMENT_STATUSES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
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
              {transactions.length === 0
                ? "No transactions to show."
                : "No transactions match this view."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                    <th className="py-3 pr-4">Transaction ID</th>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Buyer</th>
                    <th className="px-4 py-3">Seller</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="py-3 pl-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((item) => (
                    <tr
                      key={item._id}
                      className="border-b border-border last:border-0"
                    >
                      <td className="max-w-64 py-3 pr-4 text-xs break-all">
                        {item.transactionId}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{item.orderNumber}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatOrderDate(item.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3">{item.buyerName}</td>
                      <td className="px-4 py-3">{item.sellerName}</td>
                      <td className="px-4 py-3 font-semibold text-[#D96A32]">
                        {formatPrice(item.amount)}
                      </td>
                      <td className="px-4 py-3 capitalize">{item.method}</td>
                      <td className="py-3 pl-4">
                        <PaymentStatusLabel status={item.status} />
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
    </main>
  )
}
