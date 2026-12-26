"use client"

import * as React from "react"
import { toast } from "sonner"

import { BusinessFields } from "@/components/business-fields"
import { ProfilePhotoPicker } from "@/components/profile-photo-picker"
import { StatusNotice } from "@/components/status-notice"
import { Button } from "@/components/ui/button"

export function SellerApplicationForm({
  onSaved,
}: {
  onSaved: () => Promise<void>
}) {
  const [businessName, setBusinessName] = React.useState("")
  const [businessDescription, setBusinessDescription] = React.useState("")
  const [nidOrDocument, setNidOrDocument] = React.useState("")
  const [uploading, setUploading] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const response = await fetch("/api/seller-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName,
          businessDescription,
          nidOrDocument,
        }),
      })
      const payload: { error?: string } = await response.json()
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not submit your application.")
      }
      toast.success("Application sent.")
      await onSaved()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not submit your application."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <BusinessFields
        name={businessName}
        description={businessDescription}
        onNameChange={setBusinessName}
        onDescriptionChange={setBusinessDescription}
        required
      />
      <ProfilePhotoPicker
        label="NID or document photo (optional)"
        name={businessName}
        value={nidOrDocument}
        onChange={setNidOrDocument}
        onUploadingChange={setUploading}
        disabled={saving}
      />
      {error && (
        <StatusNotice tone="error" role="alert">
          {error}
        </StatusNotice>
      )}
      <Button type="submit" disabled={saving || uploading}>
        {saving ? "Submitting…" : "Submit application"}
      </Button>
    </form>
  )
}
