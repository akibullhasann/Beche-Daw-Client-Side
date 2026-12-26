"use client"

import * as React from "react"

import { RecentOrders } from "@/components/dashboard/recent-orders"
import {
  ListingStatusBadge,
  toListingStatus,
} from "@/components/listings/listing-status"
import { StatusNotice } from "@/components/status-notice"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import type { SellerListing } from "@/lib/listings"
import { formatOrderDate, formatPrice, type ApiOrder } from "@/lib/orders"

type Details = {
  profile: { phone: string; address: string }
  orders: ApiOrder[]
  listings: SellerListing[]
  sales: ApiOrder[]
}

// Details button and side panel, used in Manage Users and Manage Sellers.
export function AccountDetails({
  account,
  show,
}: {
  account: { id: string; name: string; email: string; createdAt?: string | null }
  show: "orders" | "sales"
}) {
  const [details, setDetails] = React.useState<Details | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  async function loadDetails() {
    setDetails(null)
    setError(null)
    try {
      const response = await fetch(`/api/admin/users/${account.id}`)
      const payload: { data?: Details; error?: string } = await response.json()
      if (!response.ok || !payload.data) {
        throw new Error(payload.error ?? "Could not load the details.")
      }
      setDetails(payload.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the details.")
    }
  }

  return (
    <Sheet
      onOpenChange={(open) => {
        if (open) void loadDetails()
      }}
    >
      <SheetTrigger render={<Button size="sm" variant="outline" />}>
        Details
      </SheetTrigger>
      <SheetContent className="overflow-y-auto data-[side=right]:sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{account.name}</SheetTitle>
          <SheetDescription className="break-all">{account.email}</SheetDescription>
        </SheetHeader>
        <div className="space-y-4 px-4 pb-4">
          {error ? (
            <StatusNotice tone="error" role="alert">
              {error}
            </StatusNotice>
          ) : !details ? (
            <Skeleton className="h-48 w-full" />
          ) : (
            <>
              <dl className="space-y-3">
                {[
                  { label: "Joined", value: formatOrderDate(account.createdAt ?? undefined) },
                  { label: "Phone", value: details.profile.phone || "—" },
                  { label: "Address", value: details.profile.address || "—" },
                ].map((row) => (
                  <div key={row.label}>
                    <dt className="text-xs text-muted-foreground">{row.label}</dt>
                    <dd className="mt-0.5 font-medium break-words">{row.value}</dd>
                  </div>
                ))}
              </dl>
              {show === "orders" ? (
                <RecentOrders
                  title={`Orders (${details.orders.length})`}
                  orders={details.orders}
                />
              ) : (
                <>
                  <ListingsCard listings={details.listings} />
                  <RecentOrders
                    title={`Sales (${details.sales.length})`}
                    orders={details.sales}
                  />
                </>
              )}
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function ListingsCard({ listings }: { listings: SellerListing[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Listings ({listings.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {listings.length === 0 ? (
          <p className="py-6 text-center text-muted-foreground">No listings yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {listings.map((listing) => (
              <li
                key={listing._id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <p className="min-w-0 font-medium break-words">{listing.title}</p>
                <div className="flex items-center gap-3">
                  <ListingStatusBadge status={toListingStatus(listing.status)} />
                  <span className="font-semibold">{formatPrice(listing.price)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
