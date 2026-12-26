"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { PackageCheck, ReceiptText } from "lucide-react"
import { toast } from "sonner"

import { RequestRefund } from "@/components/orders/request-refund"
import { LeaveReviewButton } from "@/components/reviews/leave-review-button"
import { Button } from "@/components/ui/button"
import { confirmDelivery, type ApiOrderDetails } from "@/lib/orders"
import { downloadReceipt } from "@/lib/receipt"

// The buyer's buttons on the order details page.
export function OrderActions({ details }: { details: ApiOrderDetails }) {
  const router = useRouter()
  const [saving, setSaving] = React.useState(false)
  const isPaid = details.paymentStatus === "paid"

  async function handleDelivered() {
    setSaving(true)
    try {
      await confirmDelivery(details._id)
      toast.success("Delivery confirmed.")
      router.refresh() // loads the order again
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not confirm delivery."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {details.orderStatus === "shipped" && (
        <Button disabled={saving} onClick={() => void handleDelivered()}>
          <PackageCheck className="size-4" aria-hidden="true" />
          {saving ? "Confirming…" : "Mark as delivered"}
        </Button>
      )}
      {details.orderStatus === "delivered" && !details.reviewed && (
        <LeaveReviewButton orderId={details._id} />
      )}
      {isPaid && (
        <Button variant="outline" onClick={() => downloadReceipt(details)}>
          <ReceiptText className="size-4" aria-hidden="true" />
          Download receipt
        </Button>
      )}
      {isPaid && !details.refundStatus && (
        <RequestRefund orderId={details._id} />
      )}
    </div>
  )
}
