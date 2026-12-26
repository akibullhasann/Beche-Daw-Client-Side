import { formatOrderDate, type ApiOrderDetails } from "@/lib/orders"
import { cn } from "@/lib/utils"

// Shows the steps of one order. Finished steps are green.
export function OrderTimeline({ details }: { details: ApiOrderDetails }) {
  const { orderStatus = "", paymentStatus = "" } = details
  const closed = ["cancelled", "refunded"].includes(orderStatus)

  const steps = [
    { label: "Order placed", done: true, date: details.createdAt },
    {
      label: "Payment confirmed",
      done: ["paid", "refunded"].includes(paymentStatus),
    },
    {
      label: "Shipped by seller",
      done: Boolean(details.shippedAt) || orderStatus === "shipped",
      date: details.shippedAt,
    },
    {
      label: "Delivered",
      done: Boolean(details.deliveredAt) || orderStatus === "delivered",
      date: details.deliveredAt,
    },
  ]
  // A closed order shows only what happened, and how it ended.
  const visible = closed
    ? [
        ...steps.filter((step) => step.done),
        {
          label: orderStatus === "refunded" ? "Refunded" : "Cancelled",
          done: true,
          date: details.updatedAt,
        },
      ]
    : steps

  return (
    <ol className="space-y-4 border-l border-border pl-4 text-sm">
      {visible.map((step) => (
        <li key={step.label} className="relative">
          <span
            className={cn(
              "absolute top-1 -left-[22px] size-3 rounded-full border-2",
              step.done ? "border-primary bg-primary" : "border-border bg-card"
            )}
          />
          <p
            className={cn("font-medium", !step.done && "text-muted-foreground")}
          >
            {step.label}
          </p>
          {step.date && (
            <p className="text-xs text-muted-foreground">
              {formatOrderDate(step.date)}
            </p>
          )}
        </li>
      ))}
    </ol>
  )
}
