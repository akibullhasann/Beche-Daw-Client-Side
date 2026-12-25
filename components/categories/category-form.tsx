"use client"

import * as React from "react"

import { FormField } from "@/components/form-field"
import { ProfilePhotoPicker } from "@/components/profile-photo-picker"
import { StatusNotice } from "@/components/status-notice"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { requestCategories, type AdminCategory } from "@/lib/admin-categories"

// One form for both jobs: no `category` means add, a `category` means edit.
export function CategoryForm({
  category,
  onSaved,
}: {
  category: AdminCategory | null
  onSaved: (name: string) => void
}) {
  const [form, setForm] = React.useState({
    name: category?.name ?? "",
    description: category?.description ?? "",
    image: category?.image ?? "",
    isActive: category?.isActive ?? true,
  })
  const [uploading, setUploading] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  function change(fields: Partial<typeof form>) {
    setForm((current) => ({ ...current, ...fields }))
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await requestCategories(
        category ? `/${category._id}` : "",
        category ? "PATCH" : "POST",
        form
      )
      onSaved(form.name.trim())
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not save the category."
      )
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 overflow-y-auto px-4 pb-4"
    >
      <FormField
        label="Name"
        name="name"
        required
        minLength={2}
        maxLength={50}
        placeholder="Electronics"
        value={form.name}
        onChange={(event) => change({ name: event.target.value })}
        disabled={saving}
      />
      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium">
          Description
        </label>
        <Textarea
          id="description"
          maxLength={300}
          placeholder="Optional"
          value={form.description}
          onChange={(event) => change({ description: event.target.value })}
          disabled={saving}
        />
      </div>
      <ProfilePhotoPicker
        label="Category image"
        name={form.name}
        value={form.image}
        onChange={(image) => change({ image })}
        onUploadingChange={setUploading}
        disabled={saving}
      />
      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          className="size-4 accent-primary"
          checked={form.isActive}
          onChange={(event) => change({ isActive: event.target.checked })}
          disabled={saving}
        />
        Active
      </label>
      {error && (
        <StatusNotice tone="error" role="alert">
          {error}
        </StatusNotice>
      )}
      <Button type="submit" disabled={saving || uploading}>
        {saving ? "Saving…" : category ? "Save changes" : "Add category"}
      </Button>
    </form>
  )
}
