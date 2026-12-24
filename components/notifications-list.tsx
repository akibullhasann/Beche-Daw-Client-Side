"use client"

import * as React from "react"

import { StatusNotice } from "@/components/status-notice"
import { formatOrderDate } from "@/lib/orders"

type Notification = {
  _id: string
  title: string
  message: string
  createdAt: string
}

// Shows the logged-in user's latest notifications. Renders nothing when there are none.
export function NotificationsList() {
  const [items, setItems] = React.useState<Notification[]>([])

  React.useEffect(() => {
    fetch("/api/orders/notifications")
      .then((response) => response.json())
      .then((payload: { data?: Notification[] }) => setItems(payload.data ?? []))
      .catch((error) => console.error("Could not load notifications", error))
  }, [])

  if (items.length === 0) return null

  return (
    <section aria-label="Notifications" className="space-y-2">
      <h2 className="text-base font-medium text-foreground">Notifications</h2>
      {items.map((item) => (
        <StatusNotice key={item._id}>
          <p className="font-medium">{item.title}</p>
          <p>
            {item.message} · {formatOrderDate(item.createdAt)}
          </p>
        </StatusNotice>
      ))}
    </section>
  )
}
