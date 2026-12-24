"use client"

import * as React from "react"
import Link from "next/link"

import { SellerApplicationForm } from "@/components/become-seller/seller-application-form"
import { StatusNotice } from "@/components/status-notice"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

type Profile = { role: string; sellerStatus: string | null }

export function BecomeSellerView() {
  const [profile, setProfile] = React.useState<Profile | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const load = React.useCallback(
    () =>
      fetch("/api/profile")
        .then(async (response) => {
          const payload: { data?: { user: Profile }; error?: string } =
            await response.json()
          if (!response.ok || !payload.data) {
            throw new Error(payload.error ?? "Could not load your status.")
          }
          setProfile(payload.data.user)
          setError(null)
        })
        .catch((error: unknown) => {
          setError(
            error instanceof Error
              ? error.message
              : "Could not load your status."
          )
        }),
    []
  )

  React.useEffect(() => {
    void load()
  }, [load])

  if (error) {
    return (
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
    )
  }

  if (!profile) return <Skeleton className="mt-6 h-72 w-full rounded-xl" />

  if (profile.sellerStatus === "approved") {
    return (
      <StatusNotice tone="success" className="mt-6">
        <p>Approved. You can now create listings.</p>
        <Button
          size="sm"
          className="mt-2"
          render={<Link href="/dashboard" />}
          nativeButton={false}
        >
          Go to seller dashboard
        </Button>
      </StatusNotice>
    )
  }

  if (profile.sellerStatus === "pending") {
    return (
      <StatusNotice tone="warning" role="status" className="mt-6">
        Pending. An admin is reviewing your application.
      </StatusNotice>
    )
  }

  return (
    <div className="mt-6 space-y-4">
      {profile.sellerStatus === "rejected" && (
        <StatusNotice tone="error">
          Rejected. Your last application was not approved.
          {profile.role === "user" && " You can apply again below."}
        </StatusNotice>
      )}
      {profile.role !== "seller" && (
        <Card>
          <CardContent>
            <SellerApplicationForm onSaved={load} />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
