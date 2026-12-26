"use client"

import * as React from "react"
import { toast } from "sonner"

import { StarRating } from "@/components/star-rating"
import { StatusNotice } from "@/components/status-notice"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

export function ReviewForm({
  orderId,
  onSaved,
}: {
  orderId: string
  onSaved: () => Promise<void>
}) {
  const [rating, setRating] = React.useState(0)
  const [comment, setComment] = React.useState("")
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (rating === 0) {
      setError("Choose a star rating first.")
      return
    }

    setSaving(true)
    setError(null)
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, rating, comment }),
      })
      const payload: { error?: string } = await response.json()
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not save your review.")
      }
      toast.success("Review saved.")
      await onSaved()
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not save your review."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <StarRating rating={rating} onChange={setRating} />
      <Textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        maxLength={1000}
        placeholder="Write a comment (optional)"
        aria-label="Comment (optional)"
      />
      {error && (
        <StatusNotice tone="error" role="alert">
          {error}
        </StatusNotice>
      )}
      <Button type="submit" disabled={saving}>
        {saving ? "Saving…" : "Submit review"}
      </Button>
    </form>
  )
}
