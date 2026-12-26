import { CircleX } from "lucide-react"

import { PaymentResult } from "@/components/payments/payment-result"

// Stripe sends the buyer here when they leave the payment page without paying.
export default function PaymentFailPage() {
  return (
    <PaymentResult
      icon={<CircleX className="size-12 text-destructive" aria-hidden="true" />}
      title="Payment cancelled"
      text="You left before paying, so your card was not charged. The unpaid order closes by itself in about 30 minutes. To try again, open the item from the listings."
    />
  )
}
