import Link from "next/link"

import { MessagePage } from "@/components/message-page"
import { Button } from "@/components/ui/button"

// The message a buyer sees after Stripe. Shared by the success and fail pages.
export function PaymentResult({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode
  title: string
  text: string
}) {
  return (
    <MessagePage icon={icon} title={title} text={text}>
      <Button
        render={<Link href="/dashboard/user/orders" />}
        nativeButton={false}
      >
        View My Orders
      </Button>
      <Button
        variant="outline"
        render={<Link href="/listings" />}
        nativeButton={false}
      >
        Back to listings
      </Button>
    </MessagePage>
  )
}
