"use client"

import * as React from "react"

import { FormField } from "@/components/form-field"
import { ProfilePhotoPicker } from "@/components/profile-photo-picker"
import { StatusNotice } from "@/components/status-notice"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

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
      <FormField
        label="Business name"
        name="businessName"
        required
        maxLength={100}
        value={businessName}
        onChange={(event) => setBusinessName(event.target.value)}
      />
      <div className="space-y-2">
        <label
          htmlFor="businessDescription"
          className="text-sm font-medium text-foreground"
        >
          Business description
          <span className="ml-1 text-destructive">*</span>
        </label>
        <Textarea
          id="businessDescription"
          required
          maxLength={1000}
          placeholder="What do you plan to sell?"
          value={businessDescription}
          onChange={(event) => setBusinessDescription(event.target.value)}
        />
      </div>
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
