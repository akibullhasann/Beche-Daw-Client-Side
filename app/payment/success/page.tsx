import { CheckCircle2 } from "lucide-react"

import { PaymentResult } from "@/components/payments/payment-result"

// Stripe sends the buyer here after paying. The real payment status is saved
// by the API, so this page points to My Orders instead of saying "Paid" itself.
export default function PaymentSuccessPage() {
  return (
    <PaymentResult
      icon={
        <CheckCircle2 className="size-12 text-primary" aria-hidden="true" />
      }
      title="Thank you for your order"
      text="We are confirming your payment with Stripe. Your order will show as paid in My Orders, usually within a few seconds."
    />
  )
}
