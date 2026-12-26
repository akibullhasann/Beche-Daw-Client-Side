"use client"

import * as React from "react"
import { RefreshCw, Search } from "lucide-react"
import { toast } from "sonner"

import { AdminOnly } from "@/components/admin-only"
import { DashboardPageHeader } from "@/components/dashboard-page-header"
import { Pagination } from "@/components/pagination"
import { StarRating } from "@/components/star-rating"
import { StatusNotice, type NoticeTone } from "@/components/status-notice"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { usePagination } from "@/hooks/use-pagination"
import { formatOrderDate } from "@/lib/orders"
import { cn } from "@/lib/utils"

type ApiReview = {
  _id: string
  orderId: string
  rating: number
  comment: string
  createdAt: string
  isRemoved?: boolean
}

type Order = {
  _id: string
  listingTitle?: string
  buyerName?: string
  sellerName?: string
}

type Review = ApiReview & {
  orderNumber: string
  listingTitle: string
  buyerName: string
  sellerName: string
}

async function loadList<T>(url: string): Promise<T[]> {
  const response = await fetch(url)
  const payload: { data?: T[]; error?: string } = await response.json()
  if (!response.ok || !payload.data) {
    throw new Error(payload.error ?? "Could not load reviews.")
  }
  return payload.data
}

// A review only stores ids, so the item and the names come from its order.
async function loadReviews(): Promise<Review[]> {
  const [reviews, orders] = await Promise.all([
    loadList<ApiReview>("/api/admin/reviews"),
    loadList<Order>("/api/admin/orders"),
  ])

  return reviews.map((review) => {
    const order = orders.find((item) => item._id === review.orderId)
    return {
      ...review,
      orderNumber: `#${review.orderId.slice(-6).toUpperCase()}`,
      listingTitle: order?.listingTitle || "Listing",
      buyerName: order?.buyerName || "Buyer",
      sellerName: order?.sellerName || "Seller",
    }
  })
}

export default function AdminReviewsPage() {
  return (
    <AdminOnly message="Only admins can manage reviews.">
      <AdminReviewsView />
    </AdminOnly>
  )
}

function AdminReviewsView() {
  const [reviews, setReviews] = React.useState<Review[]>([])
  const [loading, setLoading] = React.useState(true)
  const [notice, setNotice] = React.useState<{
    tone: NoticeTone
    text: string
  } | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)
  const [search, setSearch] = React.useState("")
  const [rating, setRating] = React.useState("all")
  const paginate = usePagination(`${search}|${rating}`)
  const [confirmId, setConfirmId] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)

  // Runs when the page opens, and again when Refresh changes reloadKey.
  React.useEffect(() => {
    let cancelled = false

    loadReviews()
      .then((data) => {
        if (!cancelled) setReviews(data)
      })
      .catch((error) => {
        if (!cancelled) setNotice({ tone: "error", text: error.message })
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  function handleRefresh() {
    setNotice(null)
    setLoading(true)
    setReloadKey((key) => key + 1)
  }

  async function removeReview(review: Review) {
    setSaving(true)
    setNotice(null)
    try {
      const response = await fetch(`/api/admin/reviews/${review._id}`, {
        method: "DELETE",
      })
      const payload: { error?: string } = await response.json()
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not remove the review.")
      }
      setReviews((prev) =>
        prev.map((item) =>
          item._id === review._id ? { ...item, isRemoved: true } : item
        )
      )
      toast.success(`Review by ${review.buyerName} removed.`)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not remove the review."
      )
    } finally {
      setSaving(false)
      setConfirmId(null)
    }
  }

  const query = search.trim().toLowerCase()
  const visible = reviews.filter(
    (review) =>
      (rating === "all" || review.rating === Number(rating)) &&
      [
        review.comment,
        review.listingTitle,
        review.orderNumber,
        review.buyerName,
        review.sellerName,
      ].some((text) => text.toLowerCase().includes(query))
  )
  const { pageItems, paging } = paginate(visible)

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <DashboardPageHeader
        title="Manage Reviews"
        description="View every review and remove abusive or fake ones."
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
              placeholder="Search comment, item, buyer, seller"
              aria-label="Search reviews"
              className="pl-9"
            />
          </div>
          <select
            aria-label="Filter by rating"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none focus:border-ring focus:ring-3 focus:ring-ring/15"
          >
            <option value="all">All ratings</option>
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>
                {value} star{value > 1 && "s"}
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
              {reviews.length === 0
                ? "No reviews to show."
                : "No reviews match this view."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                    <th className="py-3 pr-4">Review</th>
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3">Buyer</th>
                    <th className="px-4 py-3">Seller</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="py-3 pl-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((review) => (
                    <tr
                      key={review._id}
                      className="border-b border-border last:border-0"
                    >
                      <td className="max-w-sm py-3 pr-4">
                        <StarRating rating={review.rating} />
                        <p className="mt-1 break-words whitespace-pre-line">
                          {review.comment || "No comment"}
                        </p>
                      </td>
                      <td className="max-w-56 px-4 py-3 break-words">
                        <p className="font-medium">{review.listingTitle}</p>
                        <p className="text-xs text-muted-foreground">
                          Order {review.orderNumber}
                        </p>
                      </td>
                      <td className="px-4 py-3">{review.buyerName}</td>
                      <td className="px-4 py-3">{review.sellerName}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {formatOrderDate(review.createdAt)}
                      </td>
                      <td className="py-3 pl-4 text-right">
                        {review.isRemoved ? (
                          <Badge variant="secondary">Removed</Badge>
                        ) : confirmId === review._id ? (
                          <div className="flex items-center justify-end gap-2">
                            <span>Remove?</span>
                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={saving}
                              onClick={() => void removeReview(review)}
                            >
                              Yes, remove
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={saving}
                              onClick={() => setConfirmId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={saving}
                            onClick={() => setConfirmId(review._id)}
                          >
                            Remove
                          </Button>
                        )}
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
