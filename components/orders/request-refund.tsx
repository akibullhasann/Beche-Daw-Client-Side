"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { StatusNotice } from "@/components/status-notice"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { requestRefund } from "@/lib/orders"

// Button and side panel where the buyer writes why they want a refund.
export function RequestRefund({ orderId }: { orderId: string }) {
  const router = useRouter()
  const [reason, setReason] = React.useState("")
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await requestRefund(orderId, reason)
      toast.success("Refund request sent.")
      router.refresh() // the page now shows the request instead of this button
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not send your refund request."
      )
      setSaving(false)
    }
  }

  return (
    <Sheet>
      <SheetTrigger render={<Button variant="ghost" />}>
        Request refund
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Request a refund</SheetTitle>
          <SheetDescription>
            An admin will check your request. You can ask only once for each
            order.
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="space-y-3 px-4">
          <label htmlFor="refund-reason" className="text-sm font-medium">
            Why do you want a refund?
          </label>
          <Textarea
            id="refund-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={300}
            required
          />
          {error && (
            <StatusNotice tone="error" role="alert">
              {error}
            </StatusNotice>
          )}
          <Button type="submit" disabled={saving || !reason.trim()}>
            {saving ? "Sending…" : "Send request"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  )
}
