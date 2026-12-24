"use client"

import * as React from "react"
import { Camera, Loader2, Trash2 } from "lucide-react"

import { StatusNotice } from "@/components/status-notice"
import { UserAvatar } from "@/components/user-avatar"
import { cn } from "@/lib/utils"
import { uploadImage } from "@/lib/upload-image"

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
])
const MAX_BYTES = 2 * 1024 * 1024

export function ProfilePhotoPicker({
  name,
  value,
  onChange,
  onUploadingChange,
  label = "Profile photo",
  disabled = false,
}: {
  name: string
  value: string
  onChange: (url: string) => void
  onUploadingChange?: (uploading: boolean) => void
  label?: string
  disabled?: boolean
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const previewRef = React.useRef<string | null>(null)
  const [preview, setPreview] = React.useState<string | null>(null)
  const [uploading, setUploading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    }
  }, [])

  function clearPreview() {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current)
      previewRef.current = null
    }
    setPreview(null)
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    setError(null)

    if (!ALLOWED_TYPES.has(file.type)) {
      setError("Use a JPG, PNG, WEBP, or GIF image.")
      input.value = ""
      return
    }
    if (file.size > MAX_BYTES) {
      setError("Image must be smaller than 2 MB.")
      input.value = ""
      return
    }

    clearPreview()
    const objectUrl = URL.createObjectURL(file)
    previewRef.current = objectUrl
    setPreview(objectUrl)
    setUploading(true)
    onUploadingChange?.(true)

    try {
      const { url } = await uploadImage(file)
      onChange(url)
      setError(null)
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Upload failed. Please try again."
      )
    } finally {
      clearPreview()
      setUploading(false)
      onUploadingChange?.(false)
      input.value = ""
    }
  }

  function handleRemove() {
    clearPreview()
    setError(null)
    onChange("")
    if (inputRef.current) inputRef.current.value = ""
  }

  const hasPhoto = Boolean(preview || value)

  return (
    <div className="space-y-2.5">
      <span className="block text-sm font-medium text-foreground">
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-background p-3.5">
        <UserAvatar
          name={name}
          image={preview ?? (value || null)}
          className="size-14 text-lg"
        />
        <div className="min-w-0 flex-1">
          <input
            ref={inputRef}
            id="profile-photo"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            disabled={disabled || uploading}
            onChange={handleFileChange}
            className="sr-only"
          />
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="profile-photo"
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline",
                (disabled || uploading) && "pointer-events-none opacity-60"
              )}
            >
              {uploading ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Uploading…
                </>
              ) : hasPhoto ? (
                "Replace photo"
              ) : (
                "Choose a photo"
              )}
            </label>
            {hasPhoto ? (
              <button
                type="button"
                onClick={handleRemove}
                disabled={disabled || uploading}
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-destructive disabled:opacity-60"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Remove
              </button>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            JPG, PNG, WEBP or GIF · up to 2 MB
          </p>
        </div>
        {!hasPhoto && !uploading ? (
          <Camera className="size-4 text-muted-foreground" aria-hidden="true" />
        ) : null}
      </div>
      {error ? (
        <StatusNotice tone="error" role="alert">
          {error}
        </StatusNotice>
      ) : null}
    </div>
  )
}
