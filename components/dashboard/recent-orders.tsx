import {
  OrderStatusBadge,
  PaymentStatusLabel,
} from "@/components/orders/order-status"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatPrice, toOrderView, type ApiOrder } from "@/lib/orders"

// A list of orders. Used by the buyer and seller overviews and the admin details panel.
export function RecentOrders({
  orders,
  title = "Recent orders",
}: {
  orders: ApiOrder[]
  title?: string
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {orders.length === 0 ? (
          <p className="py-6 text-center text-muted-foreground">No orders yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {orders.map(toOrderView).map((order) => (
              <li
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="font-medium break-words">{order.listingTitle}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.orderNumber} · {order.placedAt}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <PaymentStatusLabel status={order.paymentStatus} />
                  <OrderStatusBadge status={order.orderStatus} />
                  <span className="font-semibold">{formatPrice(order.amount)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
