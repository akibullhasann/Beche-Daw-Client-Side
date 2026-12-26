"use client"

import * as React from "react"
import {
  Banknote,
  Heart,
  ListOrdered,
  Package,
  Store,
  Truck,
  Users,
} from "lucide-react"

import { BarChart, type ChartPoint } from "@/components/dashboard/bar-chart"
import { RecentOrders } from "@/components/dashboard/recent-orders"
import { StatCard } from "@/components/dashboard/stat-card"
import { StarRating } from "@/components/star-rating"
import { StatusNotice } from "@/components/status-notice"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { formatOrderDate, formatPrice, type ApiOrder } from "@/lib/orders"

type Totals = { orders: number; paidAmount: number; pendingShipments: number }
type ListingCounts = { active: number; pending: number; sold: number }

type BuyerData = {
  totals: Totals
  wishlistCount: number
  monthlySpent: ChartPoint[]
  recentOrders: ApiOrder[]
  recentReviews: {
    _id: string
    rating: number
    comment: string
    createdAt: string
    listingTitle?: string
  }[]
}

type SellerData = {
  totals: Totals
  listings: ListingCounts
  monthlyOrders: ChartPoint[]
  monthlyRevenue: ChartPoint[]
  recentOrders: ApiOrder[]
}

type AdminData = {
  totals: Totals
  listings: ListingCounts
  users: {
    total: number
    sellersPending: number
    sellersApproved: number
    sellersRejected: number
  }
  monthlyListings: ChartPoint[]
  monthlyApprovals: ChartPoint[]
  monthlyOrders: ChartPoint[]
  monthlyRevenue: ChartPoint[]
  popularCategories: ChartPoint[]
}

// Changes "2026-12" to "Dec".
const withMonthNames = (points: ChartPoint[]) =>
  points.map((point) => ({
    ...point,
    label: new Date(point.label).toLocaleDateString("en-GB", {
      month: "short",
      timeZone: "UTC",
    }),
  }))

// Loads the numbers of one role, then shows them with the given function.
function Overview<T>({
  role,
  children,
}: {
  role: "buyer" | "seller" | "admin"
  children: (data: T) => React.ReactNode
}) {
  const [data, setData] = React.useState<T | null>(null)
  const [error, setError] = React.useState("")

  React.useEffect(() => {
    fetch(`/api/analytics/${role}`)
      .then((response) => response.json())
      .then((payload: { data?: T; error?: string }) => {
        if (!payload.data) throw new Error(payload.error)
        setData(payload.data)
      })
      .catch((error: Error) =>
        setError(error.message || "Could not load your overview.")
      )
  }, [role])

  if (error) {
    return (
      <StatusNotice tone="error" role="alert">
        {error}
      </StatusNotice>
    )
  }
  if (!data) return <Skeleton className="h-96 w-full rounded-xl" />
  return children(data)
}

function ListingsStat({ listings }: { listings: ListingCounts }) {
  const { active, pending, sold } = listings
  return (
    <StatCard
      icon={Package}
      label="Total listings"
      value={active + pending + sold}
      hint={`${active} active · ${pending} pending · ${sold} sold`}
    />
  )
}

function ListingStatusChart({ listings }: { listings: ListingCounts }) {
  return (
    <BarChart
      title="Listing status"
      description="Listings that are active, pending or sold"
      data={[
        { label: "Active", value: listings.active },
        { label: "Pending", value: listings.pending },
        { label: "Sold", value: listings.sold },
      ]}
    />
  )
}

export function BuyerOverview() {
  return (
    <Overview<BuyerData> role="buyer">
      {(data) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard icon={ListOrdered} label="Total orders" value={data.totals.orders} hint="All statuses" />
            <StatCard icon={Banknote} label="Total spent" value={formatPrice(data.totals.paidAmount)} hint="Paid orders only" />
            <StatCard icon={Heart} label="Wishlist" value={data.wishlistCount} hint="Saved listings" />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <BarChart title="Monthly spending" description="Paid orders, last 6 months" data={withMonthNames(data.monthlySpent)} format={formatPrice} />
            <Card>
              <CardHeader>
                <CardTitle>Recent reviews</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.recentReviews.length === 0 && (
                  <p className="py-6 text-center text-muted-foreground">No reviews yet.</p>
                )}
                {data.recentReviews.map((review) => (
                  <div key={review._id} className="space-y-1">
                    <div className="flex justify-between gap-3">
                      <p className="font-medium break-words">{review.listingTitle ?? "Listing"}</p>
                      <StarRating rating={review.rating} />
                    </div>
                    <p className="line-clamp-2 break-words">{review.comment}</p>
                    <p className="text-xs text-muted-foreground">{formatOrderDate(review.createdAt)}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
          <RecentOrders orders={data.recentOrders} />
        </>
      )}
    </Overview>
  )
}

export function SellerOverview() {
  return (
    <Overview<SellerData> role="seller">
      {(data) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <ListingsStat listings={data.listings} />
            <StatCard icon={ListOrdered} label="Orders received" value={data.totals.orders} hint="All statuses" />
            <StatCard icon={Banknote} label="Sales revenue" value={formatPrice(data.totals.paidAmount)} hint="Paid orders only" />
            <StatCard icon={Truck} label="Pending shipments" value={data.totals.pendingShipments} hint="Paid, not shipped yet" />
          </div>
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            <BarChart title="Monthly revenue" description="Paid orders, last 6 months" data={withMonthNames(data.monthlyRevenue)} format={formatPrice} />
            <BarChart title="Monthly orders" description="All orders, last 6 months" data={withMonthNames(data.monthlyOrders)} />
            <ListingStatusChart listings={data.listings} />
          </div>
          <RecentOrders orders={data.recentOrders} />
        </>
      )}
    </Overview>
  )
}

export function AdminOverview() {
  return (
    <Overview<AdminData> role="admin">
      {({ users, ...data }) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard icon={Users} label="Total users" value={users.total} hint="All accounts" />
            <StatCard icon={Store} label="Total sellers" value={users.sellersApproved + users.sellersPending} hint={`${users.sellersApproved} approved · ${users.sellersPending} pending`} />
            <ListingsStat listings={data.listings} />
            <StatCard icon={ListOrdered} label="Total orders" value={data.totals.orders} hint="All statuses" />
            <StatCard icon={Banknote} label="Total revenue" value={formatPrice(data.totals.paidAmount)} hint="Paid orders only" />
          </div>
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            <BarChart title="Monthly revenue" description="Paid orders, last 6 months" data={withMonthNames(data.monthlyRevenue)} format={formatPrice} />
            <BarChart title="Monthly orders" description="All orders, last 6 months" data={withMonthNames(data.monthlyOrders)} />
            <BarChart title="Monthly listings" description="New listings, last 6 months" data={withMonthNames(data.monthlyListings)} />
            <ListingStatusChart listings={data.listings} />
            <BarChart title="Popular categories" description="Top 5 by number of listings" data={data.popularCategories} />
            <BarChart
              title="Seller applications"
              description="Sellers by approval status"
              data={[
                { label: "Pending", value: users.sellersPending },
                { label: "Approved", value: users.sellersApproved },
                { label: "Rejected", value: users.sellersRejected },
              ]}
            />
            <BarChart title="Seller approvals" description="Approved sellers, last 6 months" data={withMonthNames(data.monthlyApprovals)} />
          </div>
        </>
      )}
    </Overview>
  )
}
