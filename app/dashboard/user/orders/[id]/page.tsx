import Image from "next/image"
import { redirect } from "next/navigation"

import { DashboardPageHeader } from "@/components/dashboard-page-header"
import { OrderActions } from "@/components/orders/order-actions"
import {
  OrderStatusBadge,
  PaymentStatusLabel,
} from "@/components/orders/order-status"
import { OrderTimeline } from "@/components/orders/order-timeline"
import { StatusNotice } from "@/components/status-notice"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { UserAvatar } from "@/components/user-avatar"
import { getSessionUser } from "@/lib/admin-users"
import { forwardToExpress } from "@/lib/forward-to-express"
import { formatPrice, toOrderView, type ApiOrderDetails } from "@/lib/orders"

// Loads one order. The API only gives it to the buyer who placed it.
async function loadOrder(
  id: string
): Promise<{ data?: ApiOrderDetails; error?: string }> {
  try {
    const response = await forwardToExpress(`/orders/${encodeURIComponent(id)}`)
    return await response.json()
  } catch (error) {
    console.error("Could not load order", error)
    return { error: "Could not load this order. Please try again." }
  }
}

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await getSessionUser()
  if (!user) redirect("/login")

  const { id } = await params
  const { data: details, error } = await loadOrder(id)
  const isSeller = (user.role as string) === "seller"
  const back = isSeller
    ? { backHref: "/dashboard/seller/purchases", backLabel: "My Purchases" }
    : { backHref: "/dashboard/user/orders", backLabel: "My Orders" }

  if (!details) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <DashboardPageHeader title="Order details" {...back} />
        <StatusNotice tone="error" className="mt-6">
          {error ?? "Could not load this order. Please try again."}
        </StatusNotice>
      </main>
    )
  }

  const order = toOrderView(details)
  const { listing, seller, payment, shippingAddress: address } = details
  const image = listing?.images?.[0]
  const sellerName = seller?.businessName || order.sellerName

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <DashboardPageHeader
        title={`Order ${order.orderNumber}`}
        description={`Placed ${order.placedAt}`}
        {...back}
        action={<OrderStatusBadge status={order.orderStatus} />}
      />

      {order.orderStatus === "refunded" ? (
        <StatusNotice className="mt-6">
          This order was refunded. It can take 5 to 10 days until your bank
          shows the money.
        </StatusNotice>
      ) : order.refundStatus === "requested" ? (
        <StatusNotice tone="warning" className="mt-6">
          You asked for a refund. An admin will check your request.
        </StatusNotice>
      ) : order.refundStatus === "declined" ? (
        <StatusNotice tone="error" className="mt-6">
          An admin declined your refund request.
        </StatusNotice>
      ) : null}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Item</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 sm:flex-row">
              {image && (
                <div className="relative aspect-[4/3] shrink-0 overflow-hidden rounded-lg bg-muted sm:w-48">
                  <Image
                    src={image}
                    alt={order.listingTitle}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              )}
              <div className="min-w-0 space-y-2">
                <p className="text-base font-semibold break-words">
                  {order.listingTitle}
                </p>
                {listing && (
                  <>
                    <Badge variant="secondary" className="capitalize">
                      {listing.condition}
                    </Badge>
                    <p className="line-clamp-3 text-sm break-words text-muted-foreground">
                      {listing.description}
                    </p>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Seller</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-3">
              <UserAvatar
                name={sellerName}
                image={seller?.profileImage}
                className="size-10"
              />
              <div className="min-w-0">
                <p className="truncate font-medium">{sellerName}</p>
                <p className="text-sm text-muted-foreground">
                  {order.sellerLocation}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                {[
                  { label: "Amount", value: formatPrice(order.amount) },
                  {
                    label: "Status",
                    value: <PaymentStatusLabel status={order.paymentStatus} />,
                  },
                  {
                    label: "Transaction ID",
                    value: payment?.transactionId ?? "—",
                  },
                  {
                    label: "Delivery address",
                    value: address
                      ? [
                          address.fullName,
                          address.line1,
                          address.line2,
                          address.city,
                          address.postalCode,
                          address.country,
                        ]
                          .filter(Boolean)
                          .join(", ")
                      : "—",
                  },
                ].map((row) => (
                  <div key={row.label} className="min-w-0">
                    <dt className="text-xs text-muted-foreground">
                      {row.label}
                    </dt>
                    <dd className="mt-0.5 font-medium break-words">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Order timeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <OrderTimeline details={details} />
            <OrderActions details={details} />
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
