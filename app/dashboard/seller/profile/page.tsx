"use client"

import * as React from "react"
import Link from "next/link"
import {
  CircleAlert,
  Loader2,
  Phone,
  RefreshCw,
  ShieldCheck,
  UserRound,
} from "lucide-react"
import { toast } from "sonner"

import { BusinessFields } from "@/components/business-fields"
import { DashboardPageHeader } from "@/components/dashboard-page-header"
import { FormField } from "@/components/form-field"
import { ProfilePhotoPicker } from "@/components/profile-photo-picker"
import { StatusNotice } from "@/components/status-notice"
import { UserAvatar } from "@/components/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { authClient } from "@/lib/auth-client"

type Role = "user" | "seller" | "admin"

type Profile = {
  id: string
  name: string
  email: string
  phone: string
  role: string
  sellerStatus: string | null
  profileImage: string | null
  businessName: string
  businessDescription: string
}

function validate(name: string, phone: string): string | null {
  const cleanName = name.trim()
  if (cleanName.length < 2 || cleanName.length > 100) {
    return "Name must be between 2 and 100 characters."
  }
  const cleanPhone = phone.trim()
  if (cleanPhone) {
    if (!/^\+?[0-9\s()-]{7,25}$/.test(cleanPhone)) {
      return "Enter a valid phone number (digits, spaces, +, - or brackets)."
    }
    const digits = cleanPhone.replace(/\D/g, "")
    if (digits.length < 7 || digits.length > 15) {
      return "Phone number must contain 7 to 15 digits."
    }
  }
  return null
}

export default function SellerProfilePage() {
  const { data: session, isPending, refetch } = authClient.useSession()
  const role = (session?.user?.role ?? "user") as Role

  const [profile, setProfile] = React.useState<Profile | null>(null)
  const [name, setName] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [photo, setPhoto] = React.useState("")
  const [businessName, setBusinessName] = React.useState("")
  const [businessDescription, setBusinessDescription] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [loaded, setLoaded] = React.useState(false)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (role !== "seller") return
    let cancelled = false

    fetch("/api/profile")
      .then(async (response) => ({
        ok: response.ok,
        payload: (await response.json()) as {
          data?: { user?: Profile }
          error?: string
        },
      }))
      .then(({ ok, payload }) => {
        if (cancelled) return
        if (!ok || !payload.data?.user) {
          throw new Error(payload.error ?? "Could not load your profile.")
        }
        const user = payload.data.user
        setProfile(user)
        setName(user.name)
        setPhone(user.phone ?? "")
        setBusinessName(user.businessName)
        setBusinessDescription(user.businessDescription)
        setPhoto(user.profileImage ?? "")
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : "Could not load your profile."
          )
        }
      })
      .finally(() => {
        if (!cancelled) setLoaded(true)
      })

    return () => {
      cancelled = true
    }
  }, [role])

  async function handleRefresh() {
    setLoading(true)
    try {
      const response = await fetch("/api/profile")
      const payload: { data?: { user?: Profile }; error?: string } =
        await response.json()
      if (!response.ok || !payload.data?.user) {
        throw new Error(payload.error ?? "Could not load your profile.")
      }
      const user = payload.data.user
      setProfile(user)
      setName(user.name)
      setPhone(user.phone ?? "")
      setBusinessName(user.businessName)
      setBusinessDescription(user.businessDescription)
      setLoadError(null)
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not load your profile."
      )
    } finally {
      setLoading(false)
      setLoaded(true)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const validationError = validate(name, phone)
    if (validationError) {
      setFormError(validationError)
      return
    }
    setFormError(null)
    setSaving(true)

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          profileImage: photo,
          businessName,
          businessDescription,
        }),
      })
      const payload: { data?: { user?: Profile }; error?: string } =
        await response.json()
      if (!response.ok || !payload.data?.user) {
        throw new Error(payload.error ?? "Could not save your profile.")
      }
      const user = payload.data.user
      setProfile(user)
      setName(user.name)
      setPhone(user.phone ?? "")
      setBusinessName(user.businessName)
      setBusinessDescription(user.businessDescription)
      setPhoto(user.profileImage ?? "")
      toast.success("Profile updated and saved.")
      await refetch()
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Could not save your profile."
      )
    } finally {
      setSaving(false)
    }
  }

  if (isPending || (role === "seller" && (!loaded || loading))) {
    return (
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </main>
    )
  }

  if (role !== "seller") {
    return (
      <main className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-soft text-primary">
              <ShieldCheck className="size-6" aria-hidden="true" />
            </span>
            <CardTitle className="mt-3">Seller access required</CardTitle>
            <CardDescription>
              Profile settings for sellers are available to seller accounts.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center gap-2.5">
            <Button render={<Link href="/dashboard" />} nativeButton={false}>
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <DashboardPageHeader
        title="Profile"
        description="Keep your contact details up to date so buyers can reach you."
      />

      {loadError ? (
        <Card className="mt-6">
          <CardContent className="flex flex-col items-center px-6 py-14 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <CircleAlert className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Could not load your profile
            </h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {loadError}
            </p>
            <Button
              variant="outline"
              className="mt-5"
              onClick={() => void handleRefresh()}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="mt-6 overflow-hidden">
            <div className="h-20 bg-gradient-to-r from-[#E7F3EE] via-brand-soft to-[#FDF5E3]" />
            <CardContent className="relative pb-6">
              <div className="-mt-10 flex flex-wrap items-end justify-between gap-4 px-1">
                <div className="flex items-end gap-4">
                  <UserAvatar
                    name={profile?.name ?? "Seller"}
                    image={photo || null}
                    className="size-20 border-4 border-card text-xl shadow-sm"
                  />
                  <div className="pb-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-lg font-semibold text-foreground">
                        {profile?.name ?? "Seller"}
                      </p>
                      <Badge variant="secondary">Seller</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {profile?.email}
                    </p>
                  </div>
                </div>
                {profile?.sellerStatus === "pending" ? (
                  <StatusNotice tone="warning" className="mb-1">
                    Approval pending
                  </StatusNotice>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Your details</CardTitle>
              <CardDescription>
                Update your personal and business details. Buyers see your
                business name and description on your listings. Email and seller
                status stay protected.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <ProfilePhotoPicker
                  name={name || profile?.name || "Seller"}
                  value={photo}
                  onChange={(url) => {
                    setPhoto(url)
                  }}
                  disabled={saving}
                />

                <FormField
                  id="profile-name"
                  label="Full name"
                  icon={UserRound}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                  }}
                  placeholder="Your full name"
                  autoComplete="name"
                  disabled={saving}
                  required
                />

                <FormField
                  id="profile-phone"
                  label="Mobile phone number"
                  type="tel"
                  icon={Phone}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value)
                  }}
                  placeholder="+44 7700 900123"
                  autoComplete="tel"
                  hint="Optional. Leave blank if you do not want to share a number."
                  disabled={saving}
                />

                <BusinessFields
                  name={businessName}
                  description={businessDescription}
                  onNameChange={(value) => {
                    setBusinessName(value)
                  }}
                  onDescriptionChange={(value) => {
                    setBusinessDescription(value)
                  }}
                  disabled={saving}
                />

                {formError ? (
                  <StatusNotice tone="error" role="alert">
                    {formError}
                  </StatusNotice>
                ) : null}

                <div className="flex items-center justify-end gap-3 border-t border-border pt-5">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={saving}
                    onClick={() => {
                      setName(profile?.name ?? "")
                      setPhone(profile?.phone ?? "")
                      setBusinessName(profile?.businessName ?? "")
                      setBusinessDescription(profile?.businessDescription ?? "")
                      setPhoto(profile?.profileImage ?? "")
                      setFormError(null)
                    }}
                  >
                    Reset
                  </Button>
                  <Button type="submit" disabled={saving} className="min-w-36">
                    {saving ? (
                      <>
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                        Saving…
                      </>
                    ) : (
                      "Save changes"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </>
      )}
    </main>
  )
}
