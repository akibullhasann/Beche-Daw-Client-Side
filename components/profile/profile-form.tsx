"use client"

import * as React from "react"

import { FormField } from "@/components/form-field"
import { ProfilePhotoPicker } from "@/components/profile-photo-picker"
import { StatusNotice } from "@/components/status-notice"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { authClient } from "@/lib/auth-client"

type Profile = {
  name: string
  email: string
  phone: string
  address: string
  profileImage: string | null
}

// Loads the profile, or saves it when `init` is a PATCH request.
async function requestProfile(init?: RequestInit): Promise<Profile> {
  const response = await fetch("/api/profile", init)
  const payload: { data?: { user: Profile }; error?: string } =
    await response.json()
  if (!response.ok || !payload.data) {
    throw new Error(payload.error ?? "Something went wrong. Please try again.")
  }
  return payload.data.user
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong."
}

export function ProfileForm() {
  const { refetch } = authClient.useSession()
  const [profile, setProfile] = React.useState<Profile | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [uploading, setUploading] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [saved, setSaved] = React.useState(false)

  const load = React.useCallback(
    () =>
      requestProfile()
        .then((user) => {
          setProfile(user)
          setError(null)
        })
        .catch((error: unknown) => setError(errorMessage(error))),
    []
  )

  React.useEffect(() => {
    void load()
  }, [load])

  function change(fields: Partial<Profile>) {
    setProfile((current) => current && { ...current, ...fields })
    setSaved(false)
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!profile) return
    setSaving(true)
    setSaved(false)
    setError(null)
    try {
      const user = await requestProfile({
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name,
          phone: profile.phone,
          address: profile.address,
          profileImage: profile.profileImage ?? "",
        }),
      })
      setProfile(user)
      setSaved(true)
      // Updates the name and photo shown in the navbar.
      await refetch()
    } catch (error) {
      setError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  if (!profile) {
    return error ? (
      <StatusNotice tone="error" role="alert" className="mt-6">
        <p>{error}</p>
        <Button
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={() => void load()}
        >
          Retry
        </Button>
      </StatusNotice>
    ) : (
      <Skeleton className="mt-6 h-96 w-full rounded-xl" />
    )
  }

  return (
    <Card className="mt-6">
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <ProfilePhotoPicker
            name={profile.name}
            value={profile.profileImage ?? ""}
            onChange={(profileImage) => change({ profileImage })}
            onUploadingChange={setUploading}
            disabled={saving}
          />
          <FormField
            label="Full name"
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
            value={profile.name}
            onChange={(event) => change({ name: event.target.value })}
            disabled={saving}
          />
          <FormField
            label="Email"
            name="email"
            type="email"
            value={profile.email}
            hint="Your email cannot be changed here."
            disabled
          />
          <FormField
            label="Phone number"
            name="phone"
            type="tel"
            autoComplete="tel"
            hint="Optional"
            value={profile.phone}
            onChange={(event) => change({ phone: event.target.value })}
            disabled={saving}
          />
          <FormField
            label="Address"
            name="address"
            hint="Optional"
            maxLength={300}
            value={profile.address}
            onChange={(event) => change({ address: event.target.value })}
            disabled={saving}
          />
          {error && (
            <StatusNotice tone="error" role="alert">
              {error}
            </StatusNotice>
          )}
          {saved && (
            <StatusNotice tone="success" role="status">
              Profile saved.
            </StatusNotice>
          )}
          <Button type="submit" disabled={saving || uploading}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
