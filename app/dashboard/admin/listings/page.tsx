"use client"

import Image from "next/image"
import Link from "next/link"
import * as React from "react"
import { ImageOff, RefreshCw, Search, ShieldCheck, Star } from "lucide-react"
import { toast } from "sonner"

import { DashboardPageHeader } from "@/components/dashboard-page-header"
import {
  ListingStatusBadge,
  toListingStatus,
  type ListingStatus,
} from "@/components/listings/listing-status"
import { Pagination } from "@/components/pagination"
import { StatusNotice, type NoticeTone } from "@/components/status-notice"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { usePagination } from "@/hooks/use-pagination"
import { authClient } from "@/lib/auth-client"
import { categoryLabel } from "@/lib/categories"
import { formatPrice } from "@/lib/orders"
import { cn } from "@/lib/utils"

type Role = "user" | "seller" | "admin"

type ApiListing = {
  _id: string
  title: string
  description?: string
  images?: string[]
  price: number
  categoryId?: string
  condition?: string
  location?: string
  sellerName?: string
  status?: string
  isFeatured?: boolean
  createdAt?: string
}

type Listing = Omit<ApiListing, "status" | "images"> & {
  images: string[]
  category: string
  status: ListingStatus
}

type Filter = "all" | ListingStatus
type Sort = "newest" | "price_asc" | "price_desc"

const FILTERS: { value: Filter; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Live" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
  { value: "all", label: "All" },
]

function toListing(item: ApiListing): Listing {
  return {
    ...item,
    price: Number(item.price) || 0,
    // Only real web links, so one broken image cannot crash the page.
    images: Array.isArray(item.images)
      ? item.images.filter((src) => String(src).startsWith("https://"))
      : [],
    category: categoryLabel(item.categoryId),
    status: toListingStatus(item.status),
  }
}

export default function AdminListingsPage() {
  const { data: session, isPending } = authClient.useSession()
  const role = (session?.user?.role ?? "user") as Role
  const isAdmin = !isPending && role === "admin"

  const [listings, setListings] = React.useState<Listing[]>([])
  const [loading, setLoading] = React.useState(true)
  const [reloadKey, setReloadKey] = React.useState(0)
  const [notice, setNotice] = React.useState<{
    tone: NoticeTone
    text: string
  } | null>(null)
  const [savingId, setSavingId] = React.useState<string | null>(null)
  const [search, setSearch] = React.useState("")
  const [filter, setFilter] = React.useState<Filter>("pending")
  const [sort, setSort] = React.useState<Sort>("newest")
  const paginate = usePagination(`${search}|${filter}|${sort}`)

  // Runs when the page opens, and again when Refresh changes reloadKey.
  React.useEffect(() => {
    if (!isAdmin) return
    let cancelled = false

    async function load() {
      try {
        const response = await fetch("/api/admin/listings")
        const payload: { data?: ApiListing[]; error?: string } =
          await response.json()
        if (!response.ok || !payload.data) {
          throw new Error(payload.error ?? "Could not load listings.")
        }
        if (!cancelled) setListings(payload.data.map(toListing))
      } catch (error) {
        if (!cancelled) {
          setNotice({
            tone: "error",
            text:
              error instanceof Error
                ? error.message
                : "Could not load listings.",
          })
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [isAdmin, reloadKey])

  function handleRefresh() {
    setNotice(null)
    setLoading(true)
    setReloadKey((key) => key + 1)
  }

  // One function for every button: "status" approves/rejects, "feature" stars.
  async function updateListing(
    listing: Listing,
    action: "status" | "feature",
    body: { status: "approved" | "rejected" } | { isFeatured: boolean },
    message: string
  ) {
    setSavingId(listing._id)
    setNotice(null)
    try {
      const response = await fetch(
        `/api/admin/listings/${listing._id}/${action}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      )
      const payload: { data?: ApiListing; error?: string } =
        await response.json()
      if (!response.ok || !payload.data) {
        throw new Error(payload.error ?? "Could not update the listing.")
      }
      const { status, isFeatured } = payload.data
      setListings((prev) =>
        prev.map((item) =>
          item._id === listing._id
            ? { ...item, status: toListingStatus(status), isFeatured }
            : item
        )
      )
      toast.success(`${listing.title}: ${message}`)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update the listing."
      )
    } finally {
      setSavingId(null)
    }
  }

  if (isPending) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="mt-6 h-96 w-full rounded-xl" />
      </main>
    )
  }

  if (!isAdmin) {
    return (
      <main className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-soft text-primary">
              <ShieldCheck className="size-6" aria-hidden="true" />
            </span>
            <CardTitle className="mt-3">Admin access required</CardTitle>
            <CardDescription>Only admins can manage listings.</CardDescription>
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

  const query = search.trim().toLowerCase()
  const visible = listings
    .filter(
      (item) =>
        (filter === "all" || item.status === filter) &&
        [item.title, item.sellerName, item.category, item.location].some(
          (text) => (text ?? "").toLowerCase().includes(query)
        )
    )
    // The API already sends newest first, so 0 keeps that order.
    .sort((a, b) =>
      sort === "newest"
        ? 0
        : sort === "price_asc"
          ? a.price - b.price
          : b.price - a.price
    )
  const { pageItems, paging } = paginate(visible)

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <DashboardPageHeader
        title="Manage Listings"
        description="Review, feature and remove listings from every seller."
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw
              className={cn("size-4", loading && "animate-spin")}
              aria-hidden="true"
            />
            Refresh
          </Button>
        }
      />

      {notice && (
        <StatusNotice
          tone={notice.tone}
          role={notice.tone === "error" ? "alert" : "status"}
          className="mt-4"
        >
          {notice.text}
        </StatusNotice>
      )}

      <Card className="mt-6">
        <CardHeader className="gap-4">
          <div className="flex flex-wrap gap-2.5">
            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, seller, category"
                aria-label="Search listings"
                className="pl-9"
              />
            </div>
            <select
              aria-label="Sort listings"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none focus:border-ring focus:ring-3 focus:ring-ring/15"
            >
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTERS.map((item) => {
              const active = filter === item.value
              const count =
                item.value === "all"
                  ? listings.length
                  : listings.filter((l) => l.status === item.value).length
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(item.value)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors",
                    active
                      ? "border-primary bg-brand-soft text-primary"
                      : "border-border bg-background text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                  )}
                >
                  {item.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[11px]",
                      active ? "bg-primary/10" : "bg-muted"
                    )}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-14 w-full" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No listings match this view.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                    <th className="py-3 pr-4">Listing</th>
                    <th className="px-4 py-3">Seller</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Added</th>
                    <th className="py-3 pl-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((listing) => {
                    const saving = savingId === listing._id
                    const isLive = listing.status === "approved"
                    return (
                      <tr
                        key={listing._id}
                        className="border-b border-border align-top last:border-0"
                      >
                        <td className="max-w-sm py-3 pr-4">
                          <div className="flex gap-3">
                            <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-brand-soft text-primary/70">
                              {listing.images[0] ? (
                                <Image
                                  src={listing.images[0]}
                                  alt=""
                                  fill
                                  unoptimized
                                  sizes="44px"
                                  className="object-cover"
                                />
                              ) : (
                                <ImageOff className="size-4" aria-hidden="true" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium break-words text-foreground">
                                {listing.title}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {listing.category} · {listing.condition} ·{" "}
                                {listing.location}
                              </p>
                              <details className="mt-1 text-xs text-muted-foreground">
                                <summary className="cursor-pointer font-medium text-primary">
                                  Details
                                </summary>
                                <p className="mt-1 break-words whitespace-pre-line">
                                  {listing.description}
                                </p>
                                {listing.images.map((src, index) => (
                                  <a
                                    key={index}
                                    href={src}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-1 mr-3 inline-block text-primary underline"
                                  >
                                    Photo {index + 1}
                                  </a>
                                ))}
                              </details>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {listing.sellerName || "Unknown seller"}
                        </td>
                        <td className="px-4 py-3 font-semibold text-[#D96A32]">
                          {formatPrice(listing.price)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-col items-start gap-1.5">
                            <ListingStatusBadge status={listing.status} />
                            {listing.isFeatured && (
                              <Badge variant="secondary">Featured</Badge>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {listing.createdAt
                            ? new Date(listing.createdAt).toLocaleDateString(
                                "en-GB"
                              )
                            : "—"}
                        </td>
                        <td className="py-3 pl-4">
                          <div className="flex justify-end gap-2">
                            {(listing.status === "pending" ||
                              listing.status === "rejected") && (
                              <Button
                                size="sm"
                                disabled={saving}
                                onClick={() =>
                                  void updateListing(
                                    listing,
                                    "status",
                                    { status: "approved" },
                                    "approved."
                                  )
                                }
                              >
                                Approve
                              </Button>
                            )}
                            {isLive && (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={saving}
                                onClick={() =>
                                  void updateListing(
                                    listing,
                                    "feature",
                                    { isFeatured: !listing.isFeatured },
                                    listing.isFeatured
                                      ? "no longer featured."
                                      : "featured."
                                  )
                                }
                              >
                                <Star
                                  className={cn(
                                    "size-4",
                                    listing.isFeatured && "fill-current"
                                  )}
                                  aria-hidden="true"
                                />
                                {listing.isFeatured ? "Unfeature" : "Feature"}
                              </Button>
                            )}
                            {(isLive || listing.status === "pending") && (
                              <Button
                                size="sm"
                                variant="ghost"
                                disabled={saving}
                                onClick={() =>
                                  void updateListing(
                                    listing,
                                    "status",
                                    { status: "rejected" },
                                    isLive ? "removed." : "rejected."
                                  )
                                }
                              >
                                {isLive ? "Remove" : "Reject"}
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
          <Pagination {...paging} />
        </CardContent>
      </Card>
    </main>
  )
}
