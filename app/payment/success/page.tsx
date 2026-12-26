import { CheckCircle2 } from "lucide-react"

import { RemovePaidItems } from "@/components/cart/remove-paid-items"
import { PaymentResult } from "@/components/payments/payment-result"

// Stripe sends the buyer here after paying. The real payment status is saved
// by the API, so this page points to My Orders instead of saying "Paid" itself.
export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ items?: string }>
}) {
  const { items } = await searchParams

  return (
    <>
      <RemovePaidItems items={String(items ?? "")} />
      <PaymentResult
        icon={
          <CheckCircle2 className="size-12 text-primary" aria-hidden="true" />
        }
        title="Thank you for your order"
        text="We are confirming your payment with Stripe. Your order will show as paid in My Orders, usually within a few seconds."
      />
    </>
  )
}
