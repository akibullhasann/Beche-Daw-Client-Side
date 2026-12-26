"use client"

import Link from "next/link"
import * as React from "react"
import { Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"

// Edit and Delete buttons for one listing. Delete asks "are you sure" first.
export function ListingActions({
  id,
  title,
  onDelete,
}: {
  id: string
  title: string
  onDelete: () => Promise<void>
}) {
  const [confirming, setConfirming] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)

  async function handleDelete() {
    setDeleting(true)
    await onDelete()
    setDeleting(false)
    setConfirming(false)
  }

  if (confirming) {
    return (
      <div className="flex items-center justify-end gap-1 text-xs">
        <span>Delete?</span>
        <Button
          variant="destructive"
          size="sm"
          className="h-8 px-2.5 text-xs"
          disabled={deleting}
          onClick={() => void handleDelete()}
        >
          {deleting ? "Deleting..." : "Yes"}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2.5 text-xs"
          disabled={deleting}
          onClick={() => setConfirming(false)}
        >
          Cancel
        </Button>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        variant="ghost"
        size="sm"
        className="h-8 px-2.5 text-xs"
        render={<Link href={`/dashboard/seller/my-listings/${id}/edit`} />}
        nativeButton={false}
      >
        <Pencil className="size-3.5" aria-hidden="true" />
        Edit
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-8 px-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
        aria-label={`Delete ${title}`}
        onClick={() => setConfirming(true)}
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
      </Button>
    </div>
  )
}
