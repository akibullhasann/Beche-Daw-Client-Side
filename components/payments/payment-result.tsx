import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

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
    <main className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <Card>
        <CardContent className="flex flex-col items-center py-8 text-center">
          {icon}
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{text}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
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
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
