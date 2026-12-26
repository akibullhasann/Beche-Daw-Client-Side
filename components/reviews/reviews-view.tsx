"use client"

import * as React from "react"

import { Pagination } from "@/components/pagination"
import { ReviewForm } from "@/components/reviews/review-form"
import { StarRating } from "@/components/star-rating"
import { StatusNotice } from "@/components/status-notice"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { usePagination } from "@/hooks/use-pagination"
import {
  formatOrderDate,
  toOrderView,
  type ApiOrder,
  type OrderView,
} from "@/lib/orders"

type Review = {
  _id: string
  orderId: string
  rating: number
  comment: string
  createdAt: string
}

async function fetchList<T>(url: string): Promise<T[]> {
  const response = await fetch(url)
  const payload: { data?: T[]; error?: string } = await response.json()
  if (!response.ok || !payload.data) {
    throw new Error(payload.error ?? "Could not load your reviews.")
  }
  return payload.data
}

export function ReviewsView({ orderId }: { orderId?: string }) {
  const [orders, setOrders] = React.useState<OrderView[]>([])
  const [reviews, setReviews] = React.useState<Review[] | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const { pageItems, paging } = usePagination()(reviews ?? [])

  const load = React.useCallback(
    () =>
      Promise.all([
        fetchList<ApiOrder>("/api/orders/my-purchase"),
        fetchList<Review>("/api/reviews"),
      ])
        .then(([orderList, reviewList]) => {
          setOrders(orderList.map(toOrderView))
          setReviews(reviewList)
          setError(null)
        })
        .catch((error: unknown) => {
          setError(
            error instanceof Error
              ? error.message
              : "Could not load your reviews."
          )
        }),
    []
  )

  React.useEffect(() => {
    void load()
  }, [load])

  if (error) {
    return (
      <StatusNotice tone="error" role="alert" className="mt-6">
        <p>{error}</p>
        <Button
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={() => void load()}
        >
          Retry
        </Button>
      </StatusNotice>
    )
  }

  if (!reviews) return <Skeleton className="mt-6 h-40 w-full rounded-xl" />

  // Delivered orders without a review; the order the buyer clicked comes first.
  const toReview = orders
    .filter((order) => order.orderStatus === "delivered" && !order.reviewed)
    .sort((a, b) => Number(b.id === orderId) - Number(a.id === orderId))

  return (
    <>
      {toReview.length > 0 && (
        <section className="mt-6 space-y-4">
          <h2 className="text-lg font-semibold">Ready to review</h2>
          {toReview.map((order) => (
            <Card key={order.id}>
              <CardHeader>
                <CardTitle>{order.listingTitle}</CardTitle>
                <CardDescription>
                  Order {order.orderNumber} · Sold by {order.sellerName}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ReviewForm orderId={order.id} onSaved={load} />
              </CardContent>
            </Card>
          ))}
        </section>
      )}

      <section className="mt-6 space-y-4">
        <h2 className="text-lg font-semibold">Your reviews</h2>
        {reviews.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              No reviews yet.
            </CardContent>
          </Card>
        ) : (
          pageItems.map((review) => {
            const order = orders.find((item) => item.id === review.orderId)
            return (
              <Card key={review._id}>
                <CardHeader>
                  <CardTitle>{order?.listingTitle ?? "Listing"}</CardTitle>
                  <CardDescription>
                    Order {order?.orderNumber ?? "—"} ·{" "}
                    {formatOrderDate(review.createdAt)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <StarRating rating={review.rating} />
                  {review.comment && (
                    <p className="break-words whitespace-pre-line">
                      {review.comment}
                    </p>
                  )}
                </CardContent>
              </Card>
            )
          })
        )}
        <Pagination {...paging} />
      </section>
    </>
  )
}
