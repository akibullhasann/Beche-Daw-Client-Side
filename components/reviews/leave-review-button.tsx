import Link from "next/link"
import { MessageSquareText } from "lucide-react"

import { Button } from "@/components/ui/button"

// Opens My Reviews with this order's review form first. Shared by My Orders and My Purchases.
export function LeaveReviewButton({
  orderId,
  className,
}: {
  orderId: string
  className?: string
}) {
  return (
    <Button
      render={<Link href={`/dashboard/user/reviews?order=${orderId}`} />}
      nativeButton={false}
      className={className}
    >
      <MessageSquareText className="size-3.5" aria-hidden="true" />
      Leave a review
    </Button>
  )
}
